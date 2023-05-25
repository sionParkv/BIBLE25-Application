import { PayloadAction, createSlice } from '@reduxjs/toolkit';

export const menuSlice = createSlice({
  name: 'menu',
  initialState: {
    name: 'name',
    chapterList: [],
    verseList: [],
    snbList: [],
    snbIndex: 0,
    option: { menubar: false, searchbtn: false, bookmarkbtn: false },
  },
  reducers: {
    change: (state, action) => {
      return { ...state, ...action.payload };
    },
  },
});
