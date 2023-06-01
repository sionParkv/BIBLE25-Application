import SQLite from 'react-native-sqlite-storage';

export const db = SQLite.openDatabase(
  {
    name: process.env.SQL_BIBLE ?? '',
    location: 'default',
    createFromLocation: '~www/' + process.env.SQL_BIBLE + '.sqlite',
  },
  () => {
    console.log('3  db connect success');
  },
  (error) => {
    console.log('db connect error', error);
  }
);

export const runSQL = (bookType: string, book: number, jang: number): any => {
  const callUrl = `SELECT ${bookType} FROM mbe WHERE BOOK=${book} and JANG=${jang}`;

  try {
    db.transaction((tx) => {
      tx.executeSql(callUrl, [], (tx, results) => {
        // console.log(' 4 here:', results.rows.item(0));

        const result = [];

        for (let i = 0; i < results.rows.length; i++) {
          result.push({ idx: i, data: results.rows.item(i) });
        }

        console.log(result);

        // return results.rows.item(0);
        // const len = results.rows.length;
        // for (let i = 0; i < len; ++i) {
        //   console.log(results.rows.item(i));
        // }
      });
    });
  } catch (e) {
    console.log('db select err! ', e);
  }
};
