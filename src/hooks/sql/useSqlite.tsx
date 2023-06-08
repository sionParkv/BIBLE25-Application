import { useEffect, useState, memo } from 'react';
import { SQLiteDatabase } from 'react-native-sqlite-storage';
import { isEmpty } from 'lodash';
type columnType = '*' | '_id' | 'book' | 'jang' | 'jul' | 'bibletype' | 'content' | 'bname';
interface Props {
  db: SQLiteDatabase;
  sqlName: Array<string> | string;
  columns: Array<columnType>;
  dmlType: 'SELECT' | 'INSERT' | 'UPDATE' | 'DELETE';
  conditionType: { WHERE?: { [key: string]: string | number } };
}

export const useSqlite = ({ db, sqlName, columns, dmlType, conditionType }: Props) => {
  const [data, setData] = useState<any>();

  const readCondition = () => {
    for (const obj of Object.entries(conditionType)) {
      const [key, value] = obj;
      switch (key) {
        case 'WHERE':
          const valueObj = Object.entries(value).map(([key, value]) => {
            return `${key}=${value}`;
          });

          return `${key} ${String(valueObj).replaceAll(',', ' and ')}`;

        default:
          return '';
      }
    }
  };

  const readSQL = (name: string) => {
    switch (dmlType) {
      case 'SELECT':
        return `SELECT ${String(columns)} FROM ${name} ${readCondition()}`;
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

  const typeEvent = () => {
    if (typeof sqlName === 'string') {
      try {
        db.transaction((tx) => {
          tx.executeSql(readSQL(typeof sqlName === 'string' ? sqlName : ''), [], (tx, results) => {
            setData(results.rows.raw());
          });
        });
      } catch (e) {
        console.log(e);
      }
    } else {
      sqlName.map((name) => {
        try {
          db.transaction((tx) => {
            tx.executeSql(readSQL(name), [], (tx, results) => {
              setData((pre: any) => ({ ...pre, [name]: results.rows.raw() }));
            });
          });
        } catch (e) {
          console.log(e);
        }
      });
    }
  };

  useEffect(() => {
    typeEvent();
  }, [conditionType.WHERE]);
  return { data };
};

export default useSqlite;
