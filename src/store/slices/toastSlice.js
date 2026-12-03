import { createSlice, nanoid } from '@reduxjs/toolkit';

const toastSlice = createSlice({
  name: 'toasts',
  initialState: [],
  reducers: {
    pushToast: {
      reducer(state, action) {
        state.push(action.payload);
        if (state.length > 4) state.shift();
      },
      prepare({ type = 'info', title, message }) {
        return { payload: { id: nanoid(), type, title, message } };
      }
    },
    dismissToast(state, action) {
      return state.filter((toast) => toast.id !== action.payload);
    }
  }
});

export const { pushToast, dismissToast } = toastSlice.actions;
export const selectToasts = (state) => state.toasts;
export default toastSlice.reducer;
