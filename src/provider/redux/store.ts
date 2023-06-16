import { combineReducers, configureStore } from '@reduxjs/toolkit';
import { bibleTextSlice, indexSlice, menuSlice } from './slice';

const rootReducer = combineReducers({
  menu: menuSlice.reducer,
  index: indexSlice.reducer,
  bible: bibleTextSlice.reducer,
});

export const store = configureStore({
  reducer: rootReducer,
});
