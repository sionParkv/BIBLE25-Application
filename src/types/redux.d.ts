type combineType = {
  menu: menuStateType;
  index: indexStateType;
};

type menuStateType = {
  option: { sound: boolean; vector: boolean; note: boolean; search: boolean };
};

type indexStateType = {
  BOOK: string;
  JANG: string;
};
