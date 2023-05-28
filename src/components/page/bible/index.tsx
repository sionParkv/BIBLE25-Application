import { Box, HStack, ScrollView, Text, VStack } from 'native-base';
import { useNativeNavigation } from '../../../hooks';
import FooterLayout from '../../layout/footer/footer';
import SectionHeader from '../../layout/header/sectionHeader';
import { useState } from 'react';
import { color } from '../../../utils';
import BibleSubPage from './_side/bible';
import StudySubPage from './_side/study';
import CoreSubPage from './_side/core';
import ContemplationSubPage from './_side/contem';
import QaSubPage from './_side/qa';
import PhotoSubPage from './_side/photo';
import PageBar from '../../section/pagebar';
import { useSelector } from 'react-redux';
import PlayFooterLayout from '../../layout/footer/playFooter';

export default function BibleScreen() {
  const { navigation } = useNativeNavigation();

  const [menuIndex, setMenuIndex] = useState<number>(0);
  const states = useSelector((state) => state) as menuStateType;
  const { sound } = states.option;
  const object: { [key: string]: JSX.Element } = {
    ['성경']: <BibleSubPage />,
    ['스터디']: <StudySubPage />,
    ['핵심']: <CoreSubPage />,
    ['묵상']: <ContemplationSubPage />,
    ['QA']: <QaSubPage />,
    ['포토']: <PhotoSubPage />,
  };

  return (
    <>
      <SectionHeader
        {...{
          name: '창세기 1장',
          list: Object.keys(object),
          index: menuIndex,
          bibleMenu: states,
          onPress: (index: number) => setMenuIndex(index),
        }}
      />
      <ScrollView bg={color.white}>
        <Box flexDirection={'row'} justifyContent={'center'}>
          {object[Object.keys(object)[menuIndex]]}
        </Box>
      </ScrollView>
      <PageBar />
      {sound ? <FooterLayout /> : <PlayFooterLayout />}
    </>
  );
}
