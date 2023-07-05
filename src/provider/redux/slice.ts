import { createSlice } from '@reduxjs/toolkit';
import { gFontFamily } from '../../constant/global';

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
    name: gFontFamily,
    fontName: gFontFamily,
    size: 16,
    backgroundColor: 'white',
    fontColor: 'black'
  },
  reducers: {
    changeFont: (state, action) => {
      const { name, fontName } = action.payload;
      state.name = name;
      state.fontName = fontName;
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

export const translateSlice = createSlice({
  name: 'translate',
  initialState: ['krv'],
  reducers: {
    todo: (state, action) => {
      const { check, name } = action.payload;

      const result = check
        ? state.concat(name)
        : state.filter((data) => data !== name);

      return state.length === 1 && !check ? state : result;
    }
  }
});
