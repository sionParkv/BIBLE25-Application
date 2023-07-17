import { ScrollView } from 'native-base';
import ReadingHeaderLayout from '../../layout/header/readingHeader';
import { useCallback, useEffect, useMemo, useState } from 'react';
import ReadingSidePage from './_side/read';
import SettingSidePage from './_side/setting';
import { useNativeNavigation, useSwrMutate } from '../../../hooks';
import { api } from '../../../api/define';
import FooterLayout from '../../layout/footer/footer';
import { defaultStorage } from '../../../utils/mmkv';
import { bibleSetting, defineSQL, fetchSql } from '../../../utils';
import { useIsFocused } from '@react-navigation/native';
import Advertisting from '../../section/advertising';

import useSWR from 'swr';

export default function ReadingBibleScreen() {
  const [menuIndex, setMenuIndex] = useState<number>(0);
  const [mark, setmark] = useState<any>(null);
  const { route } = useNativeNavigation();

  const latlon = defaultStorage.getString('latlon')?.split('|');

  const isFocused = useIsFocused();

  const { data: imgData, isValidating } = useSwrMutate({
    apiUrl: api.POST_MARKET_NATIVE_HOME,
    res: { page: 301, lat: latlon?.[0], lon: latlon?.[1] }
  });

  const onMenuChange = useCallback(
    (index: number) => {
      setMenuIndex(index);
    },
    [menuIndex]
  );

  const fetcher = async (url: string) => {
    const data = await fetchSql(bibleSetting, url, ['true']);

    return data;
  };

  const settingSelectSql = `${defineSQL(['*'], 'SELECT', 'reading_table', {
    WHERE: { read: '?' }
  })}`;

  const { data, mutate } = useSWR(settingSelectSql, fetcher);
  useEffect(() => {
    if (isFocused) {
      console.log(isFocused);
      fetchSql(bibleSetting, settingSelectSql, ['true']).then((res) => {
        setmark(res);
      });
    }
  }, [isFocused]);
  /*   const handleChangeUpdateData = useCallback(
    async() => {
      const data = await fetchSql(bibleSetting, settingSelectSql, ['true']);
      mutate(settingSelectSql, data);
    },
    [],
  ) */

  const handleChangeUpdateData = async () => {
    const data = await fetchSql(bibleSetting, settingSelectSql, ['true']);
    console.log(data);
    setmark(data);
  };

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
        <>
          {isFocused && mark && (
            <ReadingSidePage readState={mark} menuIndex={menuIndex} />
          )}
          {!mark && <ReadingSidePage readState={mark} menuIndex={menuIndex} />}
        </>
      ) : (
        <SettingSidePage readState={mark} onTrigger={handleChangeUpdateData} />
      )}

      <FooterLayout />
    </>
  );
}
