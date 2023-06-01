import { useState } from 'react';
import SQLite from 'react-native-sqlite-storage';
import { db } from './dbutil';

export const useDBSql = async () => {
  const [value, setValue] = useState({ bookType: 'HKJV', book: 1, jang: 1 });
  let a;
  const [state, setState] = useState([]);
  const onPress = (e: any) => {
    console.log('메롱');
    // runSQL(value.bookType, value.book, value.jang);
  };

  const runSQL = (): any => {
    const callUrl = `SELECT ${value.bookType} FROM mbe WHERE BOOK=${value.book} and JANG=${value.jang}`;

    try {
      db.transaction((tx) => {
        tx.executeSql(callUrl, [], (tx, results) => {
          console.log(' 4 here:', results.rows.item(0));
          setState((pre: any) => pre.push(results.rows.item(0)));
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
  await runSQL();

  // a = await runSQL();

  return state;
  // return runSQL(bookType, book, jang);
};

export default useDBSql;
