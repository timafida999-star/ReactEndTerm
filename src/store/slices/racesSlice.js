import { createSlice } from '@reduxjs/toolkit';

const racesSlice = createSlice({
  name: 'races',
  initialState: { items: [], status: 'idle', error: null },
  reducers: {
    racesLoading(state) {
      state.status = 'loading';
    },
    racesReceived(state, action) {
      state.items = action.payload;
      state.status = 'ready';
    },
    racesFailed(state, action) {
      state.status = 'error';
      state.error = action.payload;
    },
    racesCleared() {
      return { items: [], status: 'idle', error: null };
    }
  }
});

export const { racesLoading, racesReceived, racesFailed, racesCleared } = racesSlice.actions;
export const selectRaces = (state) => state.races.items;
export const selectRacesStatus = (state) => state.races.status;
export default racesSlice.reducer;
