import { useCallback, useState } from 'react';
import { useSelector } from 'react-redux';
import { raceService } from '../services/raceService';
import { playerService } from '../services/playerService';
import { selectUser } from '../store/slices/authSlice';
import { useToast } from './useToast';

export const useRace = () => {
  const user = useSelector(selectUser);
  const toast = useToast();
  const [outcome, setOutcome] = useState(null);
  const [racing, setRacing] = useState(false);
  const [error, setError] = useState(null);

  const startRace = useCallback(
    async (buildId, rival) => {
      setRacing(true);
      setError(null);
      setOutcome(null);
      try {
        const [result] = await Promise.all([raceService.race(user.uid, buildId, rival), new Promise((resolve) => setTimeout(resolve, 3000))]);
        setOutcome(result);
        if (result.pinkSlip) toast.success('Pink slip won', `${rival.alias}'s ${rival.car.model} now belongs to you.`);
        if (result.pursuit === 'busted') toast.error('Busted', `The police fined you $${result.fine.toLocaleString('en-US')}.`);
        return result;
      } catch (raceError) {
        setError(raceError.message);
        toast.error('Race cancelled', raceError.message);
        return null;
      } finally {
        setRacing(false);
      }
    },
    [user, toast]
  );

  const coolDown = useCallback(async () => {
    try {
      const heat = await playerService.coolDown(user.uid);
      toast.success('Laying low', `Heat dropped to ${heat}.`);
    } catch (coolError) {
      toast.error('Cannot lay low', coolError.message);
    }
  }, [user, toast]);

  const reset = useCallback(() => {
    setOutcome(null);
    setError(null);
  }, []);

  return { outcome, racing, error, startRace, coolDown, reset };
};
