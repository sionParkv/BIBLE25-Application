import { combineReducers, configureStore } from '@reduxjs/toolkit';
import {
  advertSlice,
  bibleTextSlice,
  fontSlice,
  menuSlice,
  linkSlice,
  bibleSelectSlice
} from './slice';

const rootReducer = combineReducers({
  menu: menuSlice.reducer,
  bible: bibleTextSlice.reducer,
  advert: advertSlice.reducer,
  biblefont: fontSlice.reducer,
  link: linkSlice.reducer,
  bibleMenu: bibleSelectSlice.reducer
});

export const store = configureStore({
  reducer: rootReducer
});
