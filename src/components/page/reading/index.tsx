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
import useSWR from 'swr';

export default function ReadingBibleScreen() {
  const [testament, setTestament] = useState<'구약' | '신약'>('구약');
  const [menuIndex, setMenuIndex] = useState<number>(0);

  const latlon = defaultStorage.getString('latlon')?.split('|');

  const isFocused = useIsFocused();

  console.log(testament);

  /* const { data: imgData, isValidating } = useSwrMutate({
    apiUrl: api.POST_MARKET_NATIVE_HOME,
    res: { page: 301, lat: latlon?.[0], lon: latlon?.[1] }
  }); */

  const onMenuChange = useCallback(
    (index: number) => {
      setMenuIndex(index);
    },
    [menuIndex]
  );

  const settingSelectSql = `${defineSQL(['*'], 'SELECT', 'reading_table', {
    WHERE: { read: '?' }
  })}`;

  const fetcher = async (url: string) => {
    const data = await fetchSql(bibleSetting, url, []);

    return data;
  };

  const { data, mutate } = useSWR(settingSelectSql, fetcher);
  console.log(data);

  const handleUpdateData = useCallback(async () => {
    const data = await fetchSql(bibleSetting, settingSelectSql, []);

    mutate(settingSelectSql, data);
  }, [isFocused]);

  return (
    <>
      <ReadingHeaderLayout
        {...{
          list: ['읽기표', '설정'],
          menuIndex,
          onMenuChange
        }}
      />
      {menuIndex === 0 ? (
        <ReadingSidePage
          testament={testament}
          readState={data}
          menuIndex={menuIndex}
        />
      ) : (
        <SettingSidePage readState={data} />
      )}

      <FooterLayout />
    </>
  );
}
