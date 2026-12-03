const TRACK_WEIGHTS = {
  sprint: { power: 0.35, speed: 0.25, handling: 0.2, launch: 0.2 },
  circuit: { power: 0.25, speed: 0.15, handling: 0.4, launch: 0.2 },
  canyon: { power: 0.15, speed: 0.05, handling: 0.6, launch: 0.2 },
  drag: { power: 0.35, speed: 0.05, handling: 0, launch: 0.6 },
  highway: { power: 0.25, speed: 0.55, handling: 0.1, launch: 0.1 }
};

const NITROUS_TRACKS = { drag: 0.05, highway: 0.04, sprint: 0.035, circuit: 0.02, canyon: 0.01 };

export const TRACK_LABELS = {
  sprint: 'Sprint',
  circuit: 'Circuit',
  canyon: 'Canyon',
  drag: 'Drag',
  highway: 'Highway'
};

export const TRACK_HINTS = {
  sprint: 'Balanced: power and top speed matter most.',
  circuit: 'Corners decide it. Handling is king.',
  canyon: 'Tight hairpins. Handling outweighs everything.',
  drag: 'Pure launch. Acceleration and power win.',
  highway: 'Long straights. Top speed rules.'
};

export const tunedStats = (car, parts = {}) => {
  const engine = parts.engine || 0;
  const turbo = parts.turbo || 0;
  const tires = parts.tires || 0;
  const chassis = parts.chassis || 0;
  const hp = Math.round(car.hp * (1 + engine * 0.07 + turbo * 0.09));
  const weight = Math.round(car.weight - chassis * 25);
  const handling = Math.min(100, Math.round(car.handling + tires * 4 + chassis * 5));
  const topSpeed = Math.round(car.topSpeed * (hp / car.hp) ** 0.35);
  const acceleration = Math.max(2.1, Math.round((car.acceleration * (car.hp / hp) ** 0.6 - tires * 0.08 - turbo * 0.05) * 10) / 10);
  return { hp, weight, handling, topSpeed, acceleration, nitrous: parts.nitrous || 0 };
};

export const performanceIndex = (stats) => {
  const power = (stats.hp / stats.weight) * 250;
  return Math.round(power * 0.4 + stats.handling * 0.3 + stats.topSpeed * 0.1 + (40 / stats.acceleration) * 4);
};

export const trackRating = (stats, trackType) => {
  const weights = TRACK_WEIGHTS[trackType] || TRACK_WEIGHTS.sprint;
  const power = (stats.hp / stats.weight) * 250;
  const speed = stats.topSpeed / 3.5;
  const handling = stats.handling;
  const launch = 400 / stats.acceleration;
  const base = power * weights.power + speed * weights.speed + handling * weights.handling + launch * weights.launch;
  const boost = 1 + (stats.nitrous || 0) * (NITROUS_TRACKS[trackType] || 0.02);
  return Math.round(base * boost * 10) / 10;
};
