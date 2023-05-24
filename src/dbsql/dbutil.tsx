import SQLite from 'react-native-sqlite-storage';

export const db = SQLite.openDatabase(
  {
    name: process.env.SQL_BIBLE ? process.env.SQL_BIBLE : '',
    location: 'default',
    createFromLocation: '~www/' + process.env.SQL_BIBLE + '.sqlite'
  },
  () => {
    console.log('3  db connect success');
  },
  (error) => {
    console.log('db connect error', error);
  }
);
