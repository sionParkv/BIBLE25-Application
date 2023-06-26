import { ScrollView } from 'native-base';
import ReadingHeaderLayout from '../../layout/header/readingHeader';
import { useState } from 'react';
import ReadingSidePage from './_side/read';
import SettingSidePage from './_side/setting';

export default function ReadingBibleScreen() {
  const [testament, setTestament] = useState<'전체' | '구약' | '신약'>('전체');
  const [menuIndex, setMenuIndex] = useState<number>(0);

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
        {menuIndex === 0 && <ReadingSidePage testament={testament} />}
        {menuIndex === 2 && <SettingSidePage />}
      </ScrollView>
    </>
  );
}
