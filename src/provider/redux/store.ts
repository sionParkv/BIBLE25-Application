import { combineReducers, configureStore } from '@reduxjs/toolkit';
import { indexSlice, menuSlice } from './slice';

const rootReducer = combineReducers({
  menu: menuSlice.reducer,
  index: indexSlice.reducer,
});

export const store = configureStore({
  reducer: rootReducer,
});
