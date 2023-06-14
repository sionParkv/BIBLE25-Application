import { useEffect, useState, memo, useMemo } from 'react';
import { SQLiteDatabase, Transaction } from 'react-native-sqlite-storage';
type columnType = '*' | '_id' | 'book' | 'jang' | 'jul' | 'bibletype' | 'content' | 'bname';
interface Props {
  db: SQLiteDatabase;
  sqlName: Array<string> | string;
  columns: Array<columnType>;
  dmlType: 'SELECT' | 'INSERT' | 'UPDATE' | 'DELETE';
  conditionType: { WHERE?: { [key: string]: string | number } };
  instertData?: any[];
}

export const useSqlite = ({ db, sqlName, columns, dmlType, conditionType, instertData }: Props) => {
  const [data, setData] = useState<any | any[]>(typeof sqlName === 'string' ? [] : null);
  const [onEvent, setOnEvent] = useState<void>(() => {});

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
    switch (dmlType) {
      case 'SELECT':
        return `SELECT ${String(columns)} FROM ${name} `;
      case 'INSERT':
        return `INSERT INTO ${sqlName} (${String(columns)}) VALUES (${columns.map((_) => '?')})`;
      case 'UPDATE':
        return '';
      case 'DELETE':
        return '';
      default:
        return '';
    }
  };

  const successQuery = (name: string, tx: Transaction) => {
    const success = () => {
      console.log('Data inserted successfully with the current date.');
    };
    const error = (error: Transaction) => {
      console.log('Error occurred while inserting data:', error);
    };
    switch (dmlType) {
      case 'SELECT':
        const selectSql = `${defineSQL(name)} ${defineCondition()}`;
        tx.executeSql(selectSql, [], (tx, results) => {
          setData(results.rows.raw());
        });
        break;

      case 'INSERT':
        const insertSql = `${defineSQL(name)}`;
        console.log(insertSql);
        setOnEvent(tx.executeSql(insertSql, instertData ?? [], success, error));
        break;

      case 'UPDATE':
        return '';
      case 'DELETE':
        return '';
      default:
        return '';
    }
  };

  useMemo(() => {
    if (typeof bindeSqlName === 'string') {
      try {
        db.transaction((tx) => {
          successQuery(sqlName as string, tx);
          /*   console.log('loop1', sql);
          tx.executeSql(sql, [], (tx, results) => {
            setData(results.rows.raw());
          }); */
        });
      } catch (e) {
        console.log(e);
      }
    } else {
      bindeSqlName.map((name) => {
        try {
          db.transaction((tx) => {
            const sql = `${defineSQL(name)} ${defineCondition()}`;
            console.log('loop2', sql);
            tx.executeSql(sql, [], (tx, results) => {
              setData((pre: any) => ({ ...pre, [name]: results.rows.raw() }));
            });
          });
        } catch (e) {
          console.log(e);
        }
      });
    }
  }, [bindeSqlName, conditionType.WHERE, instertData]);

  return { data };
};

export default useSqlite;
