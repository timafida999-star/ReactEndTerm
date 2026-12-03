import { useMemo } from 'react';
import { sellValue } from '../services/garageService';
import { performanceIndex, tunedStats } from '../logic/performance';

export const useDashboardStats = ({ builds, races, player }) =>
  useMemo(() => {
    const total = races.length;
    const wins = races.filter((race) => race.result === 'win').length;
    const garageValue = builds.reduce((sum, build) => sum + sellValue(build), 0);
    const earnings = races.reduce((sum, race) => sum + race.reward, 0);
    const spent = races.reduce((sum, race) => sum + race.entryFee + race.fine, 0);
    const pursuits = races.filter((race) => race.pursuit !== 'none');
    const escapes = pursuits.filter((race) => race.pursuit === 'escaped').length;
    const best = builds
      .map((build) => ({ build, pi: performanceIndex(tunedStats(build.car, build.parts)) }))
      .sort((a, b) => b.pi - a.pi)[0];

    const byTrack = ['sprint', 'circuit', 'canyon', 'drag', 'highway'].map((type) => {
      const list = races.filter((race) => race.trackType === type);
      const trackWins = list.filter((race) => race.result === 'win').length;
      return { key: type, total: list.length, wins: trackWins, rate: list.length ? trackWins / list.length : 0 };
    });

    const byClass = ['D', 'C', 'B', 'A', 'S'].map((carClass) => ({
      key: carClass,
      count: builds.filter((build) => build.car.carClass === carClass).length
    }));

    const byBuild = builds
      .map((build) => {
        const list = races.filter((race) => race.buildId === build.id);
        return { build, races: list.length, wins: list.filter((race) => race.result === 'win').length };
      })
      .filter((entry) => entry.races > 0)
      .sort((a, b) => b.wins - a.wins);

    return {
      total,
      wins,
      losses: total - wins,
      winRate: total ? Math.round((wins / total) * 100) : 0,
      garageValue,
      earnings,
      net: earnings - spent,
      escapeRate: pursuits.length ? Math.round((escapes / pursuits.length) * 100) : 0,
      pursuits: pursuits.length,
      blacklistProgress: player?.defeated?.length || 0,
      bestBuild: best || null,
      byTrack,
      byClass,
      byBuild
    };
  }, [builds, races, player]);
