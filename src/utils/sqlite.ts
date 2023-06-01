import SQLite from 'react-native-sqlite-storage';

const successLog = () => {
  console.log('db connect success');
};

const errorLog = (error: SQLite.SQLError) => {
  console.log('db connect error', error);
};

export const MdeDB = SQLite.openDatabase(
  {
    name: 'mbe',
    location: 'default',
    createFromLocation: '~www/mbe.sqlite',
  },
  successLog,
  errorLog
);

export const DB = SQLite.openDatabase(
  {
    name: 'mbe',
    location: 'default',
    createFromLocation: '~www/other.sqlite',
  },
  successLog,
  errorLog
);
