export const CAR_CLASSES = ['D', 'C', 'B', 'A', 'S'];
export const DRIVETRAINS = ['RWD', 'AWD', 'FWD'];
export const BODY_TYPES = ['coupe', 'sedan', 'hatchback', 'muscle', 'roadster'];
export const TRACK_TYPES = ['sprint', 'circuit', 'canyon', 'drag', 'highway'];
export const CAR_SORT_FIELDS = ['price', 'hp', 'year', 'topSpeed', 'acceleration', 'handling', 'name'];
export const PAGE_SIZES = [6, 12, 24, 48];

export const CarSchema = {
  id: 'string',
  make: 'string',
  model: 'string',
  trim: 'string',
  year: 'number',
  country: 'string',
  body: BODY_TYPES,
  drivetrain: DRIVETRAINS,
  engine: 'string',
  hp: 'number',
  torque: 'number',
  weight: 'number',
  acceleration: 'number',
  topSpeed: 'number',
  handling: 'number',
  carClass: CAR_CLASSES,
  price: 'number',
  color: 'string',
  description: 'string'
};

export const RivalSchema = {
  id: 'string',
  rank: 'number',
  district: 'string',
  alias: 'string',
  crew: 'string',
  bio: 'string',
  carId: 'string',
  car: CarSchema,
  parts: 'PartsLevels',
  skill: 'number',
  track: { name: 'string', type: TRACK_TYPES, lengthKm: 'number' },
  bounty: 'number',
  repReward: 'number'
};

export const PlayerSchema = {
  displayName: 'string',
  email: 'string',
  cash: 'number',
  rep: 'number',
  heat: 'number',
  defeated: 'string[]',
  wins: 'number',
  losses: 'number',
  busts: 'number',
  escapes: 'number',
  earnings: 'number',
  createdAt: 'timestamp'
};

export const BuildSchema = {
  id: 'string',
  carId: 'string',
  car: CarSchema,
  name: 'string',
  color: 'string',
  parts: { engine: 'number', turbo: 'number', nitrous: 'number', tires: 'number', chassis: 'number' },
  invested: 'number',
  source: ['purchase', 'pink-slip'],
  createdAt: 'timestamp',
  updatedAt: 'timestamp'
};

export const RaceSchema = {
  id: 'string',
  rivalId: 'string',
  rivalAlias: 'string',
  rivalRank: 'number',
  buildId: 'string',
  buildName: 'string',
  trackName: 'string',
  trackType: TRACK_TYPES,
  result: ['win', 'loss'],
  playerTime: 'number',
  rivalTime: 'number',
  reward: 'number',
  entryFee: 'number',
  repGain: 'number',
  heatAfter: 'number',
  pursuit: ['none', 'escaped', 'busted'],
  fine: 'number',
  pinkSlip: 'boolean',
  createdAt: 'timestamp'
};

export const FavoriteSchema = {
  carId: 'string',
  title: 'string',
  carClass: CAR_CLASSES,
  price: 'number',
  addedAt: 'timestamp'
};
