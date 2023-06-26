import { ScrollView } from 'native-base';
import ReadingHeaderLayout from '../../layout/header/readingHeader';
import { useState } from 'react';
import ReadingSidePage from './_side/read';
import SettingSidePage from './_side/setting';
import Advertisting from '../../section/advertising';
import { useSwrMutate } from '../../../hooks';
import { api } from '../../../api/define';

export default function ReadingBibleScreen() {
  const [testament, setTestament] = useState<'전체' | '구약' | '신약'>('전체');
  const [menuIndex, setMenuIndex] = useState<number>(0);

  const {
    data: imgData,
    isValidating,
    handleUpdateData,
  } = useSwrMutate({
    apiUrl: api.POST_MARKET_NATIVE_HOME,
    res: { page: 301 },
  });
  console.log(imgData?.[0]?.image);
  const HandleTestamentChange = (bible: '전체' | '구약' | '신약') => {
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
          onBibleChange: HandleTestamentChange,
        }}
      />
      <ScrollView>
        <Advertisting data={imgData?.[0]} isValidating={isValidating} type="img" />

        {menuIndex === 0 && <ReadingSidePage testament={testament} />}
        {menuIndex === 2 && <SettingSidePage />}
      </ScrollView>
    </>
  );
}
