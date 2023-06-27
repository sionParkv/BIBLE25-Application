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
    BOOK: 1,
    JANG: 1,
  },
  reducers: {
    change: (state, action) => {
      return { ...state, ...action.payload };
    },
    reset: () => {
      return {
        BOOK: 1,
        JANG: 1,
      };
    },
  },
});

export const bibleTextSlice = createSlice({
  name: 'bible',
  initialState: { value: [] } as bibleTextType,
  reducers: {
    innerData: (state, action) => {
      const { index, content } = action.payload;

      const checked = state.value.find((data) => data.index === index);

      const result = checked
        ? state.value.filter((data) => data.index !== index)
        : state.value.concat({ index, content });

      return { ...{ value: result } };
    },
    reset: () => ({ value: [] }),
  },
});
export const advertSlice = createSlice({
  name: 'bible',
  initialState: [] as advertType,
  reducers: {
    in: (_, action) => {
      return action.payload;
    },
  },
});
