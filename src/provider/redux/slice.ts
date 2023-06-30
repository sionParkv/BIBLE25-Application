import { createSlice } from '@reduxjs/toolkit';

export const menuSlice = createSlice({
  name: 'menu',
  initialState: {
    option: { sound: false, vector: false, note: false, search: false }
  },
  reducers: {
    change: (state, action) => {
      return { ...state, ...action.payload };
    },
    reset: () => {
      return {
        option: { sound: false, vector: false, note: false, search: false }
      };
    }
  }
});

export const indexSlice = createSlice({
  name: 'index',
  initialState: {
    BOOK: 1,
    JANG: 1
  },
  reducers: {
    change: (state, action) => {
      return { ...state, ...action.payload };
    },
    reset: () => {
      return {
        BOOK: 1,
        JANG: 1
      };
    }
  }
});

export const bibleTextSlice = createSlice({
  name: 'bible',
  initialState: { value: [] } as bibleTextType,
  reducers: {
    innerData: (state, action) => {
      const { jul, content } = action.payload;

      const checked = state.value.find((data) => data.jul === jul);

      const result = checked
        ? state.value.filter((data) => data.jul !== jul)
        : state.value.concat({ jul, content });

      return { ...{ value: result } };
    },
    reset: () => ({ value: [] })
  }
});
export const advertSlice = createSlice({
  name: 'bible',
  initialState: [] as advertType,
  reducers: {
    in: (_, action) => {
      return action.payload;
    }
  }
});

export const fontSlice = createSlice({
  name: 'biblefont',
  initialState: {
    name: '기본체',
    fontName: 'S-CoreDream-6Bold',
    size: 16,
    backgroundColor: 'white',
    fontColor: 'black'
  },
  reducers: {
    changeFont: (state, action) => {
      state.name = action.payload;
    },
    changeOriginFont: (state, action) => {
      state.fontName = action.payload;
    },
    changeSize: (state, action) => {
      state.size = action.payload;
    },
    changeColor: (state, action) => {
      const { backgroundColor, fontColor } = action.payload;
      state.backgroundColor = backgroundColor;
      state.fontColor = fontColor;
    }
  }
});
