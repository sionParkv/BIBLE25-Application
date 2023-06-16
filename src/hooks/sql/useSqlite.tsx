import { useEffect, useState, memo, useMemo } from 'react';
import { SQLiteDatabase, Transaction } from 'react-native-sqlite-storage';
type columnType =
  | '*'
  | '_id'
  | 'book'
  | 'jang'
  | 'jul'
  | 'bibletype'
  | 'content'
  | 'bname'
  | 'is_time'
  | 'color'
  | 'language'
  | 'title';
interface Props {
  db: SQLiteDatabase;
  sqlName: Array<string> | string;
  columns: Array<columnType>;
  dmlType: 'SELECT' | 'INSERT' | 'UPDATE' | 'DELETE';
  conditionType: { WHERE?: { [key: string]: string | number } };
  insertData?: any[];
}
/**
 * @cpt4567 해당 훅은 리팩토링 필요 2 차
 */
export const useSqlite = ({ db, sqlName, columns, dmlType, conditionType, insertData }: Props) => {
  const [data, setData] = useState<any | any[]>(typeof sqlName === 'string' ? [] : null);
  const [bindeSqlName, setBindSqlName] = useState<string | Array<string>>(sqlName);

  const defineCondition = () => {
    for (const obj of Object.entries(conditionType)) {
      const [key, value] = obj;
      switch (key) {
        case 'WHERE':
          const valueObj = Object.entries(value).map(([key, value]) => {
            return `${key}=${value}`;
          });
          return `${key} ${String(valueObj).replaceAll(/,/g, ' and ')}`;

        default:
          return;
      }
    }
  };
  const defineSQL = (name: string) => {
    return {
      ['SELECT']: `SELECT ${String(columns)} FROM ${name} `,
      ['INSERT']: `INSERT INTO ${sqlName} (${String(columns)}) VALUES (${columns.map((_) => '?')})`,
      ['UPDATE']: '',
      ['DELETE']: '',
    }[dmlType];
  };

  const successQuery = (name: string, tx: Transaction) => {
    ({
      ['SELECT']: () => {
        const selectSql = `${defineSQL(name)} ${defineCondition()}`;
        tx.executeSql(selectSql, [], (tx, results) => {
          typeof sqlName === 'string'
            ? setData(results.rows.raw())
            : setData((pre: any) => ({ ...pre, [name]: results.rows.raw() }));
        });
      },
      ['INSERT']: () => {
        const insertSql = `${defineSQL(name)}`;
        setData({ sql: insertSql, objcet: { ...tx, successLog, errorLog } });
      },
      ['UPDATE']: () => {
        const updateSql = `${defineSQL(name)}`;
        setData({ sql: updateSql, objcet: { ...tx, successLog, errorLog } });
      },
      ['DELETE']: () => {
        const deleteSql = `${defineSQL(name)}`;
        setData({ sql: deleteSql, objcet: { ...tx, successLog, errorLog } });
      },
    })[dmlType]();
  };

  function successLog() {
    console.log('Data inserted successfully with the current date.');
  }
  function errorLog(error: Transaction) {
    console.log('Error occurred while inserting data:', error);
  }

  useMemo(() => {
    if (typeof bindeSqlName === 'string') {
      try {
        db.transaction((tx) => {
          successQuery(sqlName as string, tx);
        });
      } catch (e) {
        console.log(e);
      }
    } else {
      bindeSqlName.map((name) => {
        try {
          db.transaction((tx) => {
            successQuery(name, tx);
          });
        } catch (e) {
          console.log(e);
        }
      });
    }
  }, [bindeSqlName, conditionType.WHERE, insertData]);

  return { data };
};

export default useSqlite;
