import { storageService } from './storageService';

const API_URL = 'https://en.wikipedia.org/w/api.php';
const STORAGE_KEY = 'car-photos';
const TTL = 7 * 24 * 60 * 60 * 1000;
const BATCH_SIZE = 40;

const memory = new Map(Object.entries(storageService.read(STORAGE_KEY, {})).filter(([, entry]) => Date.now() - entry.savedAt < TTL));
const waiting = new Map();
let timer = null;

const persist = () => storageService.write(STORAGE_KEY, Object.fromEntries(memory));

const pageUrl = (title) => `https://en.wikipedia.org/wiki/${encodeURIComponent(title.replace(/ /g, '_'))}`;

const resolveChunk = async (titles) => {
  const params = new URLSearchParams({
    action: 'query',
    format: 'json',
    origin: '*',
    redirects: '1',
    prop: 'pageimages',
    piprop: 'thumbnail',
    pithumbsize: '960',
    titles: titles.join('|')
  });
  const response = await fetch(`${API_URL}?${params}`);
  if (!response.ok) throw new Error(`Wikipedia responded with ${response.status}`);
  const { query = {} } = await response.json();
  const normalized = Object.fromEntries((query.normalized || []).map((item) => [item.from, item.to]));
  const redirects = Object.fromEntries((query.redirects || []).map((item) => [item.from, item.to]));
  const pages = Object.fromEntries(Object.values(query.pages || {}).map((page) => [page.title, page]));
  return titles.map((title) => {
    const finalTitle = redirects[normalized[title] || title] || normalized[title] || title;
    const page = pages[finalTitle];
    return [title, { src: page?.thumbnail?.source || null, page: pageUrl(finalTitle), savedAt: Date.now() }];
  });
};

const flush = async () => {
  timer = null;
  const batch = [...waiting.entries()];
  waiting.clear();
  for (let index = 0; index < batch.length; index += BATCH_SIZE) {
    const chunk = batch.slice(index, index + BATCH_SIZE);
    try {
      const results = await resolveChunk(chunk.map(([title]) => title));
      results.forEach(([title, entry]) => memory.set(title, entry));
      persist();
      chunk.forEach(([title, callbacks]) => callbacks.forEach(({ resolve }) => resolve(memory.get(title))));
    } catch (error) {
      chunk.forEach(([, callbacks]) => callbacks.forEach(({ reject }) => reject(error)));
    }
  }
};

export const imageService = {
  getCached(title) {
    return title ? memory.get(title) || null : null;
  },
  getPhoto(title) {
    if (!title) return Promise.resolve(null);
    const cached = memory.get(title);
    if (cached) return Promise.resolve(cached);
    return new Promise((resolve, reject) => {
      if (!waiting.has(title)) waiting.set(title, []);
      waiting.get(title).push({ resolve, reject });
      if (!timer) timer = setTimeout(flush, 40);
    });
  },
  clear() {
    memory.clear();
    storageService.remove(STORAGE_KEY);
  }
};
