import { useCallback, useState } from 'react';
import { useSelector } from 'react-redux';
import { garageService } from '../services/garageService';
import { selectBuilds, selectGarageStatus } from '../store/slices/garageSlice';
import { selectUser } from '../store/slices/authSlice';
import { useToast } from './useToast';

const money = (value) => `$${value.toLocaleString('en-US')}`;

export const useGarage = () => {
  const builds = useSelector(selectBuilds);
  const status = useSelector(selectGarageStatus);
  const user = useSelector(selectUser);
  const toast = useToast();
  const [pending, setPending] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});

  const run = useCallback(
    async (action, task) => {
      if (!user) throw new Error('Sign in to manage your garage.');
      setPending(action);
      setFieldErrors({});
      try {
        return await task(user.uid);
      } catch (error) {
        if (error.fields) setFieldErrors(error.fields);
        toast.error('Action failed', error.message);
        throw error;
      } finally {
        setPending(null);
      }
    },
    [user, toast]
  );

  const buy = useCallback(
    (car, input) =>
      run('buy', async (uid) => {
        const id = await garageService.buy(uid, car, input);
        toast.success('Car purchased', `${car.make} ${car.model} is waiting in your garage.`);
        return id;
      }),
    [run, toast]
  );

  const update = useCallback(
    (buildId, changes) =>
      run('update', async (uid) => {
        const cost = await garageService.update(uid, buildId, changes);
        toast.success('Build saved', cost ? `Parts installed for ${money(cost)}.` : 'Name and paint updated.');
        return cost;
      }),
    [run, toast]
  );

  const sell = useCallback(
    (buildId) =>
      run('sell', async (uid) => {
        const value = await garageService.sell(uid, buildId);
        toast.success('Car sold', `You received ${money(value)}.`);
        return value;
      }),
    [run, toast]
  );

  return { builds, status, pending, fieldErrors, buy, update, sell, clearErrors: () => setFieldErrors({}) };
};
