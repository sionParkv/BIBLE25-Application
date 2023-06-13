import { useEffect, useState, memo, useMemo } from 'react';
import { SQLiteDatabase } from 'react-native-sqlite-storage';
type columnType = '*' | '_id' | 'book' | 'jang' | 'jul' | 'bibletype' | 'content' | 'bname';
interface Props {
  db: SQLiteDatabase;
  sqlName: Array<string> | string;
  columns: Array<columnType>;
  dmlType: 'SELECT' | 'INSERT' | 'UPDATE' | 'DELETE';
  conditionType: { WHERE?: { [key: string]: string | number } };
}

export const useSqlite = ({ db, sqlName, columns, dmlType, conditionType }: Props) => {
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
    switch (dmlType) {
      case 'SELECT':
        return `SELECT ${String(columns)} FROM ${name} `;
      case 'INSERT':
        return '';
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
          const sql = `${defineSQL(bindeSqlName)} ${defineCondition()}`;
          console.log('loop1', sql);
          tx.executeSql(sql, [], (tx, results) => {
            setData(results.rows.raw());
          });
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
  }, [bindeSqlName, conditionType.WHERE]);

  return { data };
};

export default useSqlite;
