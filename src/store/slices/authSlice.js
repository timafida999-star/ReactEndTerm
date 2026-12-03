import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { authService, authErrorMessage } from '../../services/authService';

export const signup = createAsyncThunk('auth/signup', async (form, { rejectWithValue }) => {
  try {
    return await authService.signup(form);
  } catch (error) {
    return rejectWithValue(authErrorMessage(error));
  }
});

export const login = createAsyncThunk('auth/login', async (form, { rejectWithValue }) => {
  try {
    return await authService.login(form);
  } catch (error) {
    return rejectWithValue(authErrorMessage(error));
  }
});

export const logout = createAsyncThunk('auth/logout', () => authService.logout());

const authSlice = createSlice({
  name: 'auth',
  initialState: { user: null, initialized: false, pending: false, error: null },
  reducers: {
    authChanged(state, action) {
      state.user = action.payload;
      state.initialized = true;
    },
    clearAuthError(state) {
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(signup.pending, (state) => {
        state.pending = true;
        state.error = null;
      })
      .addCase(login.pending, (state) => {
        state.pending = true;
        state.error = null;
      })
      .addCase(signup.fulfilled, (state, action) => {
        state.pending = false;
        state.user = action.payload;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.pending = false;
        state.user = action.payload;
      })
      .addCase(signup.rejected, (state, action) => {
        state.pending = false;
        state.error = action.payload;
      })
      .addCase(login.rejected, (state, action) => {
        state.pending = false;
        state.error = action.payload;
      })
      .addCase(logout.fulfilled, (state) => {
        state.user = null;
      });
  }
});

export const { authChanged, clearAuthError } = authSlice.actions;
export const selectUser = (state) => state.auth.user;
export const selectAuthReady = (state) => state.auth.initialized;
export default authSlice.reducer;
