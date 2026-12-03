import { tunedStats, trackRating } from './performance';

export const STARTING_CASH = 25000;
export const MAX_HEAT = 5;
export const ENTRY_FEE_RATE = 0.1;
export const COOL_DOWN_COST = 800;
export const SELL_RATE = 0.6;

const TRACK_BASE_SECONDS = { drag: 11, sprint: 62, circuit: 58, canyon: 66, highway: 70 };

const variance = (random) => 0.95 + random() * 0.1;

export const raceTime = (rating, track, random) => {
  const base = TRACK_BASE_SECONDS[track.type] || 60;
  const scale = track.type === 'drag' ? track.lengthKm / 0.4 : track.lengthKm / 5;
  return Math.round(((base * scale * 100) / rating) * variance(random) * 1000) / 1000;
};

export const winChance = (playerRating, rivalRating) => {
  const diff = (playerRating - rivalRating) / rivalRating;
  return Math.min(0.97, Math.max(0.03, 0.5 + diff * 4.5));
};

export const rivalRating = (rival) => trackRating(tunedStats(rival.car, rival.parts), rival.track.type) * rival.skill;

export const buildRating = (build, trackType) => trackRating(tunedStats(build.car, build.parts), trackType);

export const pursuitChance = (heat) => Math.min(0.75, heat * 0.13);

export const escapeChance = (rating) => Math.min(0.85, Math.max(0.2, 0.35 + (rating - 60) / 120));

export const isRivalUnlocked = (rival, defeated = []) => rival.rank === 10 || defeated.includes(`rival-${String(rival.rank + 1).padStart(2, '0')}`);

export const simulateRace = ({ build, rival, player, random = Math.random }) => {
  const playerRating = buildRating(build, rival.track.type);
  const opponentRating = rivalRating(rival);
  const playerTime = raceTime(playerRating, rival.track, random);
  const rivalTime = raceTime(opponentRating, rival.track, random);
  const won = playerTime < rivalTime;
  const firstWin = won && !player.defeated?.includes(rival.id);
  const entryFee = Math.round(rival.bounty * ENTRY_FEE_RATE);
  const reward = won ? (firstWin ? rival.bounty : Math.round(rival.bounty * 0.35)) : 0;
  const repGain = won ? (firstWin ? rival.repReward : Math.round(rival.repReward * 0.25)) : 10;
  const heatGain = rival.rank <= 3 ? 2 : 1;
  let heat = Math.min(MAX_HEAT, (player.heat || 0) + heatGain);
  let pursuit = 'none';
  let fine = 0;
  let escapeRep = 0;

  if (random() < pursuitChance(heat)) {
    if (random() < escapeChance(playerRating)) {
      pursuit = 'escaped';
      escapeRep = heat * 15;
    } else {
      pursuit = 'busted';
      fine = 1200 * heat;
      heat = 0;
    }
  }

  return {
    result: won ? 'win' : 'loss',
    playerRating,
    rivalRating: Math.round(opponentRating * 10) / 10,
    playerTime,
    rivalTime,
    entryFee,
    reward,
    repGain: repGain + escapeRep,
    heatAfter: heat,
    pursuit,
    fine,
    pinkSlip: firstWin,
    cashDelta: reward - entryFee - fine
  };
};
