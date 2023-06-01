import { Box, ScrollView, useDisclose } from 'native-base';
import FooterLayout from '../../layout/footer/footer';
import SectionHeaderLayout from '../../layout/header/sectionHeader';
import { useState } from 'react';
import BibleSubPage from './_side/bible';
import StudySubPage from './_side/study';
import CoreSubPage from './_side/core';
import ContemplationSubPage from './_side/contem';
import QaSubPage from './_side/qa';
import PhotoSubPage from './_side/photo';
import { useDispatch, useSelector } from 'react-redux';
import PlayFooterLayout from '../../layout/footer/playFooter';
import { menuSlice } from '../../../provider/redux/slice';
import HighLightModal from '../../modal/highlight';
import { useBaseStyle, useNativeNavigation } from '../../../hooks';
import NoteModal from '../../modal/note';
import useSqlite from '../../../hooks/sql/useSqlite';
import { MdeDB } from '../../../utils';

export default function BibleScreen() {
  const [menuIndex, setMenuIndex] = useState<number>(0);
  const [vectorType, setVectorType] = useState<'형광펜' | '북마크'>('형광펜');
  const { isOpen, onOpen, onClose } = useDisclose();
  const states = useSelector((state: combineType) => state.menu) as menuStateType;
  const dispatch = useDispatch();
  const { sound, vector } = states.option;

  const menuObject: { [key: string]: JSX.Element } = {
    ['성경']: <BibleSubPage />,
    ['스터디']: <StudySubPage />,
    ['핵심']: <CoreSubPage />,
    ['묵상']: <ContemplationSubPage />,
    ['QA']: <QaSubPage />,
    ['포토']: <PhotoSubPage />,
  };

  const vectorObject: { [key: string]: (index: number) => void } = {
    ['공유']: () => {
      console.log('공유');
    },
    ['복사']: () => {
      console.log('복사');
    },
    ['북마크']: () => {
      setVectorType('북마크');
      onOpen();
    },
    ['형광펜']: () => {
      setVectorType('형광펜');
      onOpen();
    },
    ['취소']: () => {
      dispatch(menuSlice.actions.reset());
    },
  };

  const { data } = useSqlite({
    db: MdeDB,
    sqlName: 'mbe',
    columns: ['ASV', 'BBE'],
    dmlType: 'SELECT',
    conditionType: { WHERE: { BOOK: 1, JANG: 1 } },
  });

  console.log(data);

  return (
    <>
      <HighLightModal type={vectorType} isOpen={isOpen} onClose={onClose} />
      <NoteModal pageName={'말씀 노트'} verseName={'창세기 1장'} />
      <SectionHeaderLayout
        {...{
          name: '창세기 1장',
          type: 'drawer',
          darkmode: false,
          list: vector ? Object.keys(vectorObject) : Object.keys(menuObject),
          index: menuIndex,
          bibleMenu: states,
          onPress: vector
            ? (index: number) => Object.values(vectorObject)[index](index)
            : (index: number) => setMenuIndex(index),
          advertise: false,
        }}
      />
      {menuObject[Object.keys(menuObject)[menuIndex]]}
      {sound ? <PlayFooterLayout /> : <FooterLayout />}
    </>
  );
}
