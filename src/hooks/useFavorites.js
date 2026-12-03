import { useCallback, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { favoritesService, favoriteFromCar } from '../services/favoritesService';
import { favoritesReceived, selectFavorites, selectFavoritesScope } from '../store/slices/favoritesSlice';
import { selectUser } from '../store/slices/authSlice';
import { useToast } from './useToast';

export const useFavorites = () => {
  const dispatch = useDispatch();
  const favorites = useSelector(selectFavorites);
  const scope = useSelector(selectFavoritesScope);
  const user = useSelector(selectUser);
  const toast = useToast();

  const ids = useMemo(() => new Set(favorites.map((favorite) => favorite.carId)), [favorites]);
  const isFavorite = useCallback((carId) => ids.has(carId), [ids]);

  const remove = useCallback(
    async (carId) => {
      if (!user) {
        const next = favoritesService.writeGuest(favorites.filter((favorite) => favorite.carId !== carId));
        dispatch(favoritesReceived({ items: next, scope: 'guest' }));
        return;
      }
      try {
        await favoritesService.remove(user.uid, carId);
      } catch (error) {
        toast.error('Could not update watchlist', error.message);
      }
    },
    [user, favorites, dispatch, toast]
  );

  const toggle = useCallback(
    async (car) => {
      if (ids.has(car.id)) return remove(car.id);
      const favorite = favoriteFromCar(car);
      if (!user) {
        const next = favoritesService.writeGuest([{ ...favorite, addedAt: Date.now() }, ...favorites]);
        dispatch(favoritesReceived({ items: next, scope: 'guest' }));
        toast.info('Saved on this device', 'Sign in to keep your watchlist across devices.');
        return undefined;
      }
      try {
        await favoritesService.add(user.uid, favorite);
      } catch (error) {
        toast.error('Could not update watchlist', error.message);
      }
      return undefined;
    },
    [ids, user, favorites, dispatch, toast, remove]
  );

  return { favorites, scope, isFavorite, toggle, remove };
};
