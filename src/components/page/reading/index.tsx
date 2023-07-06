import { ScrollView } from 'native-base';
import ReadingHeaderLayout from '../../layout/header/readingHeader';
import { useState } from 'react';
import ReadingSidePage from './_side/read';
import SettingSidePage from './_side/setting';
import Advertisting from '../../section/advertising';
import { useSwrMutate } from '../../../hooks';
import { api } from '../../../api/define';
import FooterLayout from '../../layout/footer/footer';
import { defaultStorage } from '../../../utils/mmkv';

export default function ReadingBibleScreen() {
  const [testament, setTestament] = useState<'구약' | '신약'>('구약');
  const [menuIndex, setMenuIndex] = useState<number>(0);

  const latlon = defaultStorage.getString('latlon')?.split('|');

  const { data: imgData, isValidating } = useSwrMutate({
    apiUrl: api.POST_MARKET_NATIVE_HOME,
    res: { page: 301, lat: latlon?.[0], lon: latlon?.[1] }
  });

  const HandleTestamentChange = (bible: '구약' | '신약') => {
    setTestament(bible);
  };

  const onMenuChange = (index: number) => {
    setMenuIndex(index);
  };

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

      <ScrollView>
        <Advertisting
          data={imgData?.[0]}
          isValidating={isValidating}
          type="img"
        />
        {menuIndex === 2 ? (
          <SettingSidePage />
        ) : (
          <ReadingSidePage testament={testament} />
        )}
      </ScrollView>
      <FooterLayout />
    </>
  );
}
