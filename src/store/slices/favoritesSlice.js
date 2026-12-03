import { createSlice } from '@reduxjs/toolkit';

const favoritesSlice = createSlice({
  name: 'favorites',
  initialState: { items: [], scope: 'guest' },
  reducers: {
    favoritesReceived(state, action) {
      state.items = action.payload.items;
      state.scope = action.payload.scope;
    }
  }
});

export const { favoritesReceived } = favoritesSlice.actions;
export const selectFavorites = (state) => state.favorites.items;
export const selectFavoritesScope = (state) => state.favorites.scope;
export default favoritesSlice.reducer;
