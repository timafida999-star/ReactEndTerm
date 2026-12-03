import { fakeServer } from '../api/fakeServer';
import { createCache } from './cacheService';

const cache = createCache(5 * 60 * 1000);
const inFlight = new Map();

const cached = (key) => {
  const hit = cache.get(key);
  if (hit) return Promise.resolve(hit);
  if (!inFlight.has(key)) {
    inFlight.set(
      key,
      fakeServer
        .get(key)
        .then((value) => cache.set(key, value))
        .finally(() => inFlight.delete(key))
    );
  }
  return inFlight.get(key);
};

export const rivalsService = {
  list() {
    return cached('/rivals');
  },
  getById(id) {
    return cached(`/rivals/${id}`);
  },
  invalidate() {
    cache.invalidate('/rivals');
  }
};
