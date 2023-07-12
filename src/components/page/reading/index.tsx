import { ScrollView } from 'native-base';
import ReadingHeaderLayout from '../../layout/header/readingHeader';
import { useCallback, useEffect, useState } from 'react';
import ReadingSidePage from './_side/read';
import SettingSidePage from './_side/setting';
import { useSwrMutate } from '../../../hooks';
import { api } from '../../../api/define';
import FooterLayout from '../../layout/footer/footer';
import { defaultStorage } from '../../../utils/mmkv';
import { bibleSetting, defineSQL, fetchSql } from '../../../utils';
import { useIsFocused } from '@react-navigation/native';

export default function ReadingBibleScreen() {
  const [testament, setTestament] = useState<'구약' | '신약'>('구약');
  const [menuIndex, setMenuIndex] = useState<number>(0);

  const [readState, setReadState] = useState<any[]>([]);

  const latlon = defaultStorage.getString('latlon')?.split('|');

  const isFocused = useIsFocused();

  const { data: imgData, isValidating } = useSwrMutate({
    apiUrl: api.POST_MARKET_NATIVE_HOME,
    res: { page: 301, lat: latlon?.[0], lon: latlon?.[1] }
  });

  const HandleTestamentChange = useCallback(
    (bible: '구약' | '신약') => {
      setTestament(bible);
    },
    [testament]
  );

  /*  const HandleTestamentChange = (bible: '구약' | '신약') => {
    setTestament(bible);
  }; */

  const onMenuChange = useCallback(
    (index: number) => {
      setMenuIndex(index);
    },
    [menuIndex]
  );

  /*   const onMenuChange = (index: number) => {
    setMenuIndex(index);
  };
 */
  useEffect(() => {
    const settingSelectSql = `${defineSQL(['*'], 'SELECT', 'reading_table', {
      WHERE: { read: '?' }
    })}`;

    fetchSql(bibleSetting, settingSelectSql, ['true']).then((res: any) => {
      console.log(res);
      setReadState(res);
    });

    return () => {};
  }, [isFocused]);

  return (
    <>
      <ReadingHeaderLayout
        {...{
          list: ['읽기표', '듣기표', '설정'],
          menuIndex,
          onMenuChange,
          onBibleChange: HandleTestamentChange
        }}
      />
      {menuIndex === 0 && (
        <ReadingSidePage
          testament={testament}
          readState={readState}
          menuIndex={menuIndex}
        />
      )}
      {menuIndex === 1 && (
        <ReadingSidePage
          testament={testament}
          readState={readState}
          menuIndex={menuIndex}
        />
      )}
      {menuIndex === 2 && <SettingSidePage readState={readState} />}

      <FooterLayout />
    </>
  );
}
