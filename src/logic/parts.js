export const MAX_LEVEL = 3;

export const PARTS = [
  { key: 'engine', label: 'Engine', description: 'Cams, intake and exhaust. More power across the rev range.' },
  { key: 'turbo', label: 'Forced Induction', description: 'Bigger boost for a serious power gain and quicker launches.' },
  { key: 'nitrous', label: 'Nitrous', description: 'Burst of power on straights, drag strips and highways.' },
  { key: 'tires', label: 'Tires', description: 'Stickier compound for grip in corners and off the line.' },
  { key: 'chassis', label: 'Chassis', description: 'Coilovers and weight reduction for sharper handling.' }
];

export const LEVEL_NAMES = ['Stock', 'Street', 'Pro', 'Elite'];

const LEVEL_COST = [0, 1500, 4000, 9000];
const CLASS_MULTIPLIER = { D: 0.5, C: 0.8, B: 1, A: 1.5, S: 2.2 };

export const emptyParts = () => Object.fromEntries(PARTS.map((part) => [part.key, 0]));

export const partLevelCost = (carClass, level) => Math.round((LEVEL_COST[level] || 0) * (CLASS_MULTIPLIER[carClass] || 1));

export const upgradeCost = (carClass, fromLevel, toLevel) => {
  let total = 0;
  for (let level = fromLevel + 1; level <= toLevel; level += 1) total += partLevelCost(carClass, level);
  return total;
};

export const tuningCost = (carClass, currentParts, nextParts) =>
  PARTS.reduce((sum, { key }) => {
    const from = currentParts[key] || 0;
    const to = nextParts[key] || 0;
    return to > from ? sum + upgradeCost(carClass, from, to) : sum;
  }, 0);
