import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { authService } from '../services/authService';
import { playerService } from '../services/playerService';
import { garageService } from '../services/garageService';
import { raceService } from '../services/raceService';
import { favoritesService } from '../services/favoritesService';
import { authChanged, selectUser } from '../store/slices/authSlice';
import { playerLoading, playerReceived, playerFailed, playerCleared } from '../store/slices/playerSlice';
import { garageLoading, garageReceived, garageFailed, garageCleared } from '../store/slices/garageSlice';
import { racesLoading, racesReceived, racesFailed, racesCleared } from '../store/slices/racesSlice';
import { favoritesReceived } from '../store/slices/favoritesSlice';
import { isFirebaseConfigured } from '../config/firebase';

export const useSessionSync = () => {
  const dispatch = useDispatch();
  const user = useSelector(selectUser);
  const uid = user?.uid;

  useEffect(() => authService.onChange((nextUser) => dispatch(authChanged(nextUser))), [dispatch]);

  useEffect(() => {
    if (!uid) {
      dispatch(playerCleared());
      dispatch(garageCleared());
      dispatch(racesCleared());
      dispatch(favoritesReceived({ items: favoritesService.readGuest(), scope: 'guest' }));
      return undefined;
    }
    if (!isFirebaseConfigured) return undefined;

    dispatch(playerLoading());
    dispatch(garageLoading());
    dispatch(racesLoading());

    const fail = (action) => (error) => dispatch(action(error.message));
    const unsubscribers = [
      playerService.subscribe(uid, (profile) => dispatch(playerReceived(profile)), fail(playerFailed)),
      garageService.subscribe(uid, (builds) => dispatch(garageReceived(builds)), fail(garageFailed)),
      raceService.subscribe(uid, (races) => dispatch(racesReceived(races)), fail(racesFailed)),
      favoritesService.subscribe(uid, (items) => dispatch(favoritesReceived({ items, scope: 'user' })), () => null)
    ];

    favoritesService.mergeGuest(uid).catch(() => null);

    return () => unsubscribers.forEach((unsubscribe) => unsubscribe());
  }, [uid, dispatch]);
};
