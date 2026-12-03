import { createSlice } from '@reduxjs/toolkit';

const playerSlice = createSlice({
  name: 'player',
  initialState: { profile: null, status: 'idle', error: null },
  reducers: {
    playerLoading(state) {
      state.status = 'loading';
      state.error = null;
    },
    playerReceived(state, action) {
      state.profile = action.payload;
      state.status = 'ready';
    },
    playerFailed(state, action) {
      state.status = 'error';
      state.error = action.payload;
    },
    playerCleared() {
      return { profile: null, status: 'idle', error: null };
    }
  }
});

export const { playerLoading, playerReceived, playerFailed, playerCleared } = playerSlice.actions;
export const selectPlayer = (state) => state.player.profile;
export const selectPlayerStatus = (state) => state.player.status;
export default playerSlice.reducer;
