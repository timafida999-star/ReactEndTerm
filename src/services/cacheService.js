export const createCache = (ttlMs) => {
  const store = new Map();
  return {
    get(key) {
      const entry = store.get(key);
      if (!entry) return null;
      if (Date.now() - entry.time > ttlMs) {
        store.delete(key);
        return null;
      }
      return entry.value;
    },
    set(key, value) {
      store.set(key, { value, time: Date.now() });
      return value;
    },
    invalidate(prefix = '') {
      [...store.keys()].filter((key) => key.startsWith(prefix)).forEach((key) => store.delete(key));
    }
  };
};
