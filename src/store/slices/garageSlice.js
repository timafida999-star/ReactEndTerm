import { createSlice } from '@reduxjs/toolkit';

const garageSlice = createSlice({
  name: 'garage',
  initialState: { items: [], status: 'idle', error: null },
  reducers: {
    garageLoading(state) {
      state.status = 'loading';
      state.error = null;
    },
    garageReceived(state, action) {
      state.items = action.payload;
      state.status = 'ready';
    },
    garageFailed(state, action) {
      state.status = 'error';
      state.error = action.payload;
    },
    garageCleared() {
      return { items: [], status: 'idle', error: null };
    }
  }
});

export const { garageLoading, garageReceived, garageFailed, garageCleared } = garageSlice.actions;
export const selectBuilds = (state) => state.garage.items;
export const selectGarageStatus = (state) => state.garage.status;
export const selectBuildById = (id) => (state) => state.garage.items.find((build) => build.id === id);
export default garageSlice.reducer;
