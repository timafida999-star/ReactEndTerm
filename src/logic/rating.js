import { PARTS } from './parts';
import { performanceIndex, tunedStats } from './performance';

export const streetRating = (car, parts = {}) => {
  const installed = PARTS.reduce((sum, part) => sum + (parts[part.key] || 0), 0);
  const value = performanceIndex(tunedStats(car, parts)) / 24 + installed * 0.08;
  return Math.min(10, Math.round(value * 100) / 100);
};
