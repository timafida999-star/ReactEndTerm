const PREFIX = 'redline:';

export const storageService = {
  read(key, fallback) {
    try {
      const raw = localStorage.getItem(PREFIX + key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  },
  write(key, value) {
    try {
      localStorage.setItem(PREFIX + key, JSON.stringify(value));
    } catch {
      return false;
    }
    return true;
  },
  remove(key) {
    try {
      localStorage.removeItem(PREFIX + key);
    } catch {
      return false;
    }
    return true;
  }
};
