type combineType = {
  menu: menuStateType;
  index: indexStateType;
};

type menuStateType = {
  option: { sound: boolean; vector: boolean; note: boolean; search: boolean };
};

type indexStateType = {
  step: string;
  varse: string;
};
