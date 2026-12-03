export const toQueryString = (params) => {
  const search = new URLSearchParams();
  Object.keys(params)
    .sort()
    .forEach((key) => {
      const value = params[key];
      if (value === undefined || value === null || value === '') return;
      if (Array.isArray(value)) {
        if (value.length) search.set(key, value.join(','));
        return;
      }
      search.set(key, String(value));
    });
  return search.toString();
};
