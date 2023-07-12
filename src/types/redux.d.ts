type combineType = {
  menu: menuStateType;
  index: indexStateType;
  bible: bibleTextType;
  advert: advertType;
  biblefont: fontStateType;
  translate: stirng[];
};

type menuStateType = {
  option: { sound: boolean; vector: boolean; note: boolean; search: boolean };
};

type indexStateType = {
  BOOK: string;
  JANG: string;
};

type bibleTextType = { value: { jul: number; content: string }[] };

type advertType = {
  id: number;
  title: string;
  image: string;
  link: string;
}[];

type fontStateType = {
  name: string;
  fontName: string;
  size: number;
  backgroundColor: string;
  fontColor: string;
  julColor: string;
};
