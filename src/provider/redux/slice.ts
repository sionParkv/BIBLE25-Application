import { createSlice } from '@reduxjs/toolkit';
import { gFontFamily, gFontTitle } from '../../constant/global';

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

// TODO : 성경 위치 정보 값 저장 후 sql 저장 용 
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
    fontName: gFontTitle,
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

export const linkSlice = createSlice({
  name: 'link',
  initialState: [
    { id: 4, link: '' },
    { id: 5, link: '' }
  ],
  reducers: {
    in: (_, action) => {
      return action.payload;
    }
  }
});
