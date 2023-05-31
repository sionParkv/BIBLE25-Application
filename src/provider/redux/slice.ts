import { createSlice } from '@reduxjs/toolkit';

export const menuSlice = createSlice({
  name: 'menu',
  initialState: {
    option: { sound: false, vector: false, note: false, search: false },
  },
  reducers: {
    change: (state, action) => {
      return { ...state, ...action.payload };
    },
    reset: () => {
      return {
        option: { sound: false, vector: false, note: false, search: false },
      };
    },
  },
});

export const indexSlice = createSlice({
  name: 'index',
  initialState: {
    step: '',
    varse: '',
  },
  reducers: {
    change: (state, action) => {
      return { ...state, ...action.payload };
    },
  },
});
