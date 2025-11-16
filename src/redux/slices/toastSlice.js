import { createSlice } from '@reduxjs/toolkit';
const initialState = {
  toasts: [],
};
const toastSlice = createSlice({
  name: 'toast',
  initialState,
  reducers: {
    showToast: (state, action) => {
      state.toasts.push({
        id: Date.now(),
        ...action.payload
      });
    },
    removeToast: (state, action) => {
      state.toasts = state.toasts.filter(toast => toast.id !== action.payload);
    },
  },
});
export const { showToast, removeToast } = toastSlice.actions;
export default toastSlice.reducer;
