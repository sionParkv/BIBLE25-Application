import { combineReducers, configureStore } from '@reduxjs/toolkit';
import {
  advertSlice,
  bibleTextSlice,
  fontSlice,
  // indexSlice,
  menuSlice
} from './slice';

const rootReducer = combineReducers({
  menu: menuSlice.reducer,
  // index: indexSlice.reducer,
  bible: bibleTextSlice.reducer,
  advert: advertSlice.reducer,
  biblefont: fontSlice.reducer
});

export const store = configureStore({
  reducer: rootReducer
});
