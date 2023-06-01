import { useEffect, useState } from 'react';
import { SQLiteDatabase } from 'react-native-sqlite-storage';

type columnType =
  | '*'
  | 'ASV'
  | 'BBE'
  | 'BHS'
  | 'BHSJ'
  | 'BHSJM'
  | 'BNAME'
  | 'BOOK'
  | 'BRT'
  | 'CHA'
  | 'CUVT'
  | 'DBY'
  | 'DOUAY'
  | 'EBNAME'
  | 'ELB'
  | 'ESV'
  | 'GWT'
  | 'HCSB'
  | 'HKJV'
  | 'JPG'
  | 'JPS'
  | 'JPT'
  | 'KJV'
  | 'KJVS'
  | 'KRB'
  | 'KRV'
  | 'KRVCHIM'
  | 'KRVHJ'
  | 'KRVNHJ'
  | 'KUV'
  | 'LND'
  | 'LSG'
  | 'LUT'
  | 'LXX'
  | 'LXXEO'
  | 'NASB'
  | 'NEG'
  | 'NIV'
  | 'NKJV'
  | 'NKOR'
  | 'NKRV'
  | 'NKSB'
  | 'NLT'
  | 'NRSV'
  | 'RST'
  | 'RSV'
  | 'RV'
  | 'SCH'
  | 'Segond21'
  | 'SRV'
  | 'SWE'
  | 'TISCH'
  | 'TKV'
  | 'TRSC'
  | 'TRSP'
  | 'TRST'
  | 'UBS'
  | 'VOL'
  | 'WEB'
  | 'WEP'
  | 'WHGNT'
  | 'YLT';

interface Props {
  db: SQLiteDatabase;
  sqlName: string;
  columns: Array<columnType>;
  dmlType: 'SELCT' | 'INSERT' | 'UPDATE' | 'DELETE';
  conditionType: { WHERE?: { [key: string]: string | number } };
}

type returnType = {
  data: any;
};

export const useSqlite = ({ db, sqlName, columns, dmlType, conditionType }: Props): returnType => {
  const [data, setData] = useState<{ [key in columnType]: string }[] | null>(null);

  useEffect(() => {
    const readCondition = () => {
      for (const obj of Object.entries(conditionType)) {
        const [key, value] = obj;
        switch (key) {
          case 'WHERE':
            const valueObj = Object.entries(value);

            console.log(JSON.stringify(value).replaceAll(':', '=').replaceAll('"', ''));

            return `${key} value`;

          default:
            return '';
        }
      }
    };

    console.log(readCondition());

    const readSQL = () => {
      switch (dmlType) {
        case 'SELCT':
          return `SELECT ${String(columns)} FROM ${sqlName} WHERE BOOK=1 and JANG=1`;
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

    try {
      db.transaction((tx) => {
        tx.executeSql(readSQL(), [], (tx, results) => {
          setData(results.rows.raw());
        });
      });
    } catch (e) {
      console.log(e);
    }
  }, []);

  return { data };
};

export default useSqlite;
