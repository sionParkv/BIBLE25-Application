import { combineReducers, configureStore } from '@reduxjs/toolkit';
import {
  advertSlice,
  bibleTextSlice,
  fontSlice,
  indexSlice,
  menuSlice,
  translateSlice
} from './slice';

const rootReducer = combineReducers({
  menu: menuSlice.reducer,
  index: indexSlice.reducer,
  bible: bibleTextSlice.reducer,
  advert: advertSlice.reducer,
  biblefont: fontSlice.reducer,
  translate: translateSlice.reducer
});

export const store = configureStore({
  reducer: rootReducer
});
