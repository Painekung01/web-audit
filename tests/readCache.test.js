import test from 'node:test';
import assert from 'node:assert/strict';
import { createReadCache } from '../src/services/readCache.js';

const deferred = () => {
  let resolve;
  let reject;
  const promise = new Promise((yes, no) => { resolve = yes; reject = no; });
  return { promise, resolve, reject };
};

test('same-key simultaneous readers share one load and get isolated copies', async () => {
  const cache = createReadCache();
  let calls = 0;
  const load = async () => { calls++; return [{ id: 1 }]; };
  const [a, b] = await Promise.all([cache.get('page', load), cache.get('page', load)]);
  a[0].id = 99;
  assert.equal(b[0].id, 1);
  assert.equal((await cache.get('page', load))[0].id, 1);
  assert.equal(calls, 1);
});

test('expiration reloads and distinct search/filter/page keys remain independent', async () => {
  let now = 0;
  let calls = 0;
  const cache = createReadCache({ now: () => now, ttlMs: 30 });
  const load = async () => ++calls;
  await cache.get('page=1&search=A&type=1', load);
  now = 29;
  assert.equal(await cache.get('page=1&search=A&type=1', load), 1);
  for (const key of ['page=2&search=A&type=1', 'page=1&search=B&type=1', 'page=1&search=A&type=2']) await cache.get(key, load);
  now = 30;
  assert.equal(await cache.get('page=1&search=A&type=1', load), 5);
});

test('empty successful results are cached; errors and undefined results are retried', async () => {
  const cache = createReadCache();
  let calls = 0;
  const load = async () => { calls++; return []; };
  await cache.get('empty', load); await cache.get('empty', load);
  assert.equal(calls, 1);
  await assert.rejects(cache.get('failed', async () => { throw new Error('database unavailable'); }));
  assert.equal(await cache.get('failed', async () => 'recovered'), 'recovered');
  await cache.get('undefined', async () => undefined);
  assert.equal(await cache.get('undefined', async () => 'retry'), 'retry');
});

test('cancelling one consumer does not cancel the other or its shared load', async () => {
  const cache = createReadCache();
  const wait = deferred();
  const controller = new AbortController();
  const first = cache.get('shared', () => wait.promise, { signal: controller.signal });
  const second = cache.get('shared', () => { throw new Error('duplicate load'); });
  const rejected = assert.rejects(first, { name: 'AbortError' });
  controller.abort();
  wait.resolve({ value: 42 });
  await rejected;
  assert.deepEqual(await second, { value: 42 });
});

test('already-aborted consumers do not start work', async () => {
  const controller = new AbortController(); controller.abort();
  await assert.rejects(createReadCache().get('none', () => { throw new Error('must not load'); }, { signal: controller.signal }), { name: 'AbortError' });
});

test('mutation invalidation rejects old in-flight results and preserves the fresh result', async () => {
  const cache = createReadCache();
  const old = deferred();
  const first = cache.get('page', () => old.promise, { tags: ['programs'] });
  const rejected = assert.rejects(first, { name: 'AbortError' });
  cache.invalidate(['programs']);
  assert.equal(await cache.get('page', async () => 'new', { tags: ['programs'] }), 'new');
  old.resolve('old');
  await rejected;
  assert.equal(await cache.get('page', async () => 'should not load'), 'new');
});

test('targeted invalidation keeps unrelated data and bounds cache entries', async () => {
  const cache = createReadCache({ maxEntries: 2 });
  await cache.get('program', async () => 1, { tags: ['programs'] });
  await cache.get('ram', async () => 2, { tags: ['hardware:ram'] });
  cache.invalidate(['programs']);
  assert.equal(await cache.get('ram', async () => 999), 2);
  await cache.get('program', async () => 3, { tags: ['programs'] });
  await cache.get('storage', async () => 4, { tags: ['hardware:storage'] });
  assert.equal(await cache.get('ram', async () => 5), 5);
});
