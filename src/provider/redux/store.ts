import { combineReducers } from 'redux';
import { configureStore } from '@reduxjs/toolkit';
import { menuSlice } from './slice';

export const store = configureStore({
  reducer: menuSlice.reducer,
});
