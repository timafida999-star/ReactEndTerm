import { ApiError } from './ApiError';

const tables = new Map();
const DATA_URL = `${import.meta.env.BASE_URL}api`;

const wait = (signal) =>
  new Promise((resolve, reject) => {
    const duration = 220 + Math.random() * 680;
    const timer = setTimeout(resolve, duration);
    signal?.addEventListener('abort', () => {
      clearTimeout(timer);
      reject(new DOMException('Request aborted', 'AbortError'));
    });
  });

const loadTable = async (name) => {
  if (!tables.has(name)) {
    const request = fetch(`${DATA_URL}/${name}.json`)
      .then((response) => {
        if (!response.ok) throw new ApiError(`Failed to load ${name}`, response.status);
        return response.json();
      })
      .catch((error) => {
        tables.delete(name);
        if (error instanceof ApiError) throw error;
        throw new ApiError('Network is unavailable', 0, 'network-error');
      });
    tables.set(name, request);
  }
  return tables.get(name);
};

const numberParam = (params, key) => {
  const raw = params.get(key);
  if (raw === null || raw === '') return null;
  const value = Number(raw);
  return Number.isFinite(value) ? value : null;
};

const listParam = (params, key) =>
  (params.get(key) || '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);

const sorters = {
  name: (a, b) => `${a.make} ${a.model}`.localeCompare(`${b.make} ${b.model}`),
  price: (a, b) => a.price - b.price,
  hp: (a, b) => a.hp - b.hp,
  year: (a, b) => a.year - b.year,
  topSpeed: (a, b) => a.topSpeed - b.topSpeed,
  acceleration: (a, b) => a.acceleration - b.acceleration,
  handling: (a, b) => a.handling - b.handling
};

const listCars = async (params) => {
  const cars = await loadTable('cars');
  const q = (params.get('q') || '').trim().toLowerCase();
  const classes = listParam(params, 'class');
  const drivetrains = listParam(params, 'drivetrain');
  const bodies = listParam(params, 'body');
  const make = params.get('make');
  const country = params.get('country');
  const minPrice = numberParam(params, 'minPrice');
  const maxPrice = numberParam(params, 'maxPrice');
  const minHp = numberParam(params, 'minHp');
  const sort = sorters[params.get('sort')] ? params.get('sort') : 'price';
  const order = params.get('order') === 'desc' ? -1 : 1;
  const page = Math.max(1, numberParam(params, 'page') || 1);
  const limit = Math.min(48, Math.max(1, numberParam(params, 'limit') || 12));

  const filtered = cars.filter((car) => {
    if (q && !`${car.make} ${car.model} ${car.trim} ${car.engine}`.toLowerCase().includes(q)) return false;
    if (classes.length && !classes.includes(car.carClass)) return false;
    if (drivetrains.length && !drivetrains.includes(car.drivetrain)) return false;
    if (bodies.length && !bodies.includes(car.body)) return false;
    if (make && car.make !== make) return false;
    if (country && car.country !== country) return false;
    if (minPrice !== null && car.price < minPrice) return false;
    if (maxPrice !== null && car.price > maxPrice) return false;
    if (minHp !== null && car.hp < minHp) return false;
    return true;
  });

  const sorted = [...filtered].sort((a, b) => sorters[sort](a, b) * order || a.id.localeCompare(b.id));
  const total = sorted.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const start = (page - 1) * limit;
  return {
    data: sorted.slice(start, start + limit),
    meta: { total, page, limit, totalPages, sort, order: order === 1 ? 'asc' : 'desc' }
  };
};

const getCar = async (id) => {
  const cars = await loadTable('cars');
  const car = cars.find((item) => item.id === id);
  if (!car) throw new ApiError(`Car "${id}" was not found`, 404, 'not-found');
  return car;
};

const getCarMeta = async () => {
  const cars = await loadTable('cars');
  const unique = (key) => [...new Set(cars.map((car) => car[key]))].sort();
  return {
    makes: unique('make'),
    countries: unique('country'),
    priceRange: [Math.min(...cars.map((car) => car.price)), Math.max(...cars.map((car) => car.price))],
    total: cars.length
  };
};

const attachCar = async (rival) => ({ ...rival, car: await getCar(rival.carId) });

const listRivals = async () => {
  const rivals = await loadTable('rivals');
  const withCars = await Promise.all(rivals.map(attachCar));
  return withCars.sort((a, b) => b.rank - a.rank);
};

const getRival = async (id) => {
  const rivals = await loadTable('rivals');
  const rival = rivals.find((item) => item.id === id);
  if (!rival) throw new ApiError(`Rival "${id}" was not found`, 404, 'not-found');
  return attachCar(rival);
};

const routes = [
  { pattern: /^\/cars\/meta$/, handler: () => getCarMeta() },
  { pattern: /^\/cars\/([\w-]+)$/, handler: (_params, [id]) => getCar(id) },
  { pattern: /^\/cars$/, handler: (params) => listCars(params) },
  { pattern: /^\/rivals\/([\w-]+)$/, handler: (_params, [id]) => getRival(id) },
  { pattern: /^\/rivals$/, handler: () => listRivals() }
];

export const fakeServer = {
  async get(url, { signal } = {}) {
    const [path, query = ''] = url.split('?');
    const params = new URLSearchParams(query);
    await wait(signal);
    for (const route of routes) {
      const match = path.match(route.pattern);
      if (match) {
        const result = await route.handler(params, match.slice(1));
        if (signal?.aborted) throw new DOMException('Request aborted', 'AbortError');
        return structuredClone(result);
      }
    }
    throw new ApiError(`Unknown endpoint ${path}`, 404, 'not-found');
  }
};
