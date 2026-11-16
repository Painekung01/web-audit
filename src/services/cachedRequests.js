import { requestJson } from './httpClient';
import { createReadCache } from './readCache';

const readCache = createReadCache();

export function cachedRead(path, { signal, tags = [] } = {}) {
  // Each consumer can cancel independently; it must not abort a shared fetch.
  return readCache.get(path, () => requestJson(path), { signal, tags });
}

export function invalidateReads(tags) {
  readCache.invalidate(tags);
}

export async function mutateAndInvalidate(path, options, tags) {
  const result = await requestJson(path, options);
  invalidateReads(tags);
  return result;
}

if (typeof window !== 'undefined') {
  window.addEventListener('program-status-changed', () => invalidateReads(['programs']));
  window.addEventListener('program-privilege-revoked', () => invalidateReads(['programs']));
  window.addEventListener('hardware-status-changed', () => invalidateReads(['hardware:ram', 'hardware:storage']));
}
