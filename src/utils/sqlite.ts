import SQLite, { SQLiteDatabase } from 'react-native-sqlite-storage';

const successLog = () => {
  console.log('db connect success');
};

const errorLog = (error: SQLite.SQLError) => {
  console.log('db connect error', error);
};

export const godtubeBibleDB = SQLite.openDatabase(
  {
    name: 'godtube_bible',
    location: 'default',
    createFromLocation: '~www/godtube_bible.db',
  },
  successLog,
  errorLog
);

export const bookmark = SQLite.openDatabase(
  {
    name: 'bookmark',
    location: 'default',
    createFromLocation: '~www/bookmark.sqlite',
  },
  successLog,
  errorLog
);

export const bibleSetting = SQLite.openDatabase(
  {
    name: 'bible_setting',
    location: 'default',
    createFromLocation: '~www/bible_setting.db',
  },
  successLog,
  errorLog
);
