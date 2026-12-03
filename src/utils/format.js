export const money = (value = 0) => `$${Math.round(value).toLocaleString('en-US')}`;

export const compactMoney = (value = 0) => {
  if (value >= 1_000_000) return `$${(value / 1_000_000).toFixed(value >= 10_000_000 ? 0 : 1)}M`;
  if (value >= 1000) return `$${Math.round(value / 1000)}K`;
  return `$${value}`;
};

export const seconds = (value) => `${value.toFixed(2)}s`;

export const carTitle = (car) => `${car.make} ${car.model}`;

export const dateTime = (timestamp) =>
  timestamp ? new Date(timestamp).toLocaleString('en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }) : '—';

export const date = (timestamp) =>
  timestamp ? new Date(timestamp).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

export const capitalize = (text = '') => text.charAt(0).toUpperCase() + text.slice(1);
