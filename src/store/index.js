import { configureStore } from '@reduxjs/toolkit';
import auth from './slices/authSlice';
import player from './slices/playerSlice';
import garage from './slices/garageSlice';
import races from './slices/racesSlice';
import favorites from './slices/favoritesSlice';
import toasts from './slices/toastSlice';

export const store = configureStore({
  reducer: { auth, player, garage, races, favorites, toasts }
});
