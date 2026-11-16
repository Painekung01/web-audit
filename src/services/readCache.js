/** Bounded, short-lived cache for successful reads; mutations never use it. */
export function createReadCache({ ttlMs = 30_000, maxEntries = 100, now = Date.now } = {}) {
  const values = new Map();
  const pending = new Map();
  const abortError = () => new DOMException('Read cancelled or invalidated', 'AbortError');
  const clone = (value) => structuredClone(value);

  function subscribe(promise, signal) {
    if (signal?.aborted) return Promise.reject(abortError());
    return new Promise((resolve, reject) => {
      const abort = () => reject(abortError());
      signal?.addEventListener('abort', abort, { once: true });
      promise.then((value) => {
        if (signal?.aborted) reject(abortError());
        else resolve(clone(value));
      }, reject).finally(() => signal?.removeEventListener('abort', abort));
    });
  }

  function get(key, load, { signal, tags = [] } = {}) {
    if (signal?.aborted) return Promise.reject(abortError());
    const cached = values.get(key);
    if (cached && cached.expiresAt > now()) {
      values.delete(key);
      values.set(key, cached);
      return subscribe(Promise.resolve(cached.value), signal);
    }
    values.delete(key);
    let entry = pending.get(key);
    if (!entry) {
      entry = { tags: new Set(tags), invalidated: false };
      entry.promise = Promise.resolve().then(load).then((value) => {
        if (entry.invalidated) throw abortError();
        if (value !== undefined) {
          values.set(key, { value: clone(value), tags: entry.tags, expiresAt: now() + ttlMs });
          while (values.size > maxEntries) values.delete(values.keys().next().value);
        }
        return value;
      }).finally(() => {
        if (pending.get(key) === entry) pending.delete(key);
      });
      pending.set(key, entry);
    }
    return subscribe(entry.promise, signal);
  }

  function invalidate(tags) {
    const matches = (entry) => !tags || tags.some((tag) => entry.tags.has(tag));
    for (const [key, entry] of values) if (matches(entry)) values.delete(key);
    for (const [key, entry] of pending) if (matches(entry)) {
      entry.invalidated = true;
      pending.delete(key);
    }
  }

  return { get, invalidate };
}
