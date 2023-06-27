type combineType = {
  menu: menuStateType;
  index: indexStateType;
  bible: bibleTextType;
  advert: advertType;
};

type menuStateType = {
  option: { sound: boolean; vector: boolean; note: boolean; search: boolean };
};

type indexStateType = {
  BOOK: string;
  JANG: string;
};

type bibleTextType = { value: { index: number; content: string }[] };

type advertType = {
  id: number;
  title: string;
  image: string;
  link: string;
}[];
