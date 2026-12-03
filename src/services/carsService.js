import { fakeServer } from '../api/fakeServer';
import { toQueryString } from '../api/queryString';
import { createCache } from './cacheService';

const cache = createCache(2 * 60 * 1000);

const inFlight = new Map();

const cached = async (key, request) => {
  const hit = cache.get(key);
  if (hit) return hit;
  if (!inFlight.has(key)) {
    const promise = request()
      .then((value) => cache.set(key, value))
      .finally(() => inFlight.delete(key));
    inFlight.set(key, promise);
  }
  return inFlight.get(key);
};

export const carsService = {
  buildListUrl(params) {
    const query = toQueryString(params);
    return query ? `/cars?${query}` : '/cars';
  },
  list(params) {
    const url = this.buildListUrl(params);
    return cached(url, () => fakeServer.get(url));
  },
  getById(id) {
    const url = `/cars/${id}`;
    return cached(url, () => fakeServer.get(url));
  },
  getMeta() {
    return cached('/cars/meta', () => fakeServer.get('/cars/meta'));
  },
  invalidate() {
    cache.invalidate('/cars');
  }
};
