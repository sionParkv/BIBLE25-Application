import { useDisclose } from 'native-base';
import FooterLayout from '../../layout/footer/footer';
import SectionHeaderLayout from '../../layout/header/sectionHeader';
import { useEffect, useMemo, useRef, useState } from 'react';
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
import NoteModal from '../../modal/note';
import { BibleStep } from '../../../utils/define';
import { useBaseStyle, useSwrMutate } from '../../../hooks';
import { api } from '../../../api/define';
import Advertisting from '../../section/advertising';
import { bibleSetting, defineSQL } from '../../../utils';
import useAlert from '../../../hooks/modal/useAlert';
import { isEmpty } from 'lodash';
import { ScrollView } from 'react-native';

export default function BibleScreen() {
  const [menuIndex, setMenuIndex] = useState<number>(0);
  const { color } = useBaseStyle();

  const scrollRef = useRef<ScrollView>(null);

  const [vectorType, setVectorType] = useState<'형광펜' | '북마크'>('형광펜');
  const [markData, setSetMarkData] = useState<any[]>([]);

  const { isOpen, onOpen, onClose } = useDisclose();

  const [tigger, setTrigger] = useState<number>(1);

  const mapState = (state: combineType) => ({
    menuState: state.menu as menuStateType,
    chapterState: state.index as indexStateType,
    textState: state.bible as bibleTextType,
  });
  const { menuState, chapterState, textState } = useSelector(mapState);

  const { Alert, onOpen: onWarringOpen } = useAlert({ title: '항목을 선택해주세요.' });

  const { sound, vector } = menuState.option;

  const { BOOK, JANG } = chapterState;

  const name = `${BibleStep[Number(BOOK) - 1].name} ${JANG}장`;

  const {
    data: imgData,
    isValidating,
    handleUpdateData,
  } = useSwrMutate({
    apiUrl: api.POST_MARKET_NATIVE_BIBLE,
    res: { jang: chapterState.JANG },
  });

  useMemo(() => {
    handleUpdateData({ jang: chapterState.JANG });
  }, [chapterState]);

  const dispatch = useDispatch();

  const onOffsetReset = () => {
    scrollRef.current && scrollRef.current.scrollTo({ y: 0, animated: false });
  };
  useMemo(() => {
    const selectSql = `${defineSQL(['color', 'type', 'jul', 'type'], 'SELECT', 'bible_setting', {
      WHERE: chapterState,
    })}`;

    tigger &&
      (() => {
        bibleSetting.transaction((tx) => {
          tx.executeSql(selectSql, [], (_, results) => {
            setSetMarkData(results.rows.raw());
          });
        });
        onOffsetReset();
      })();
  }, [chapterState, tigger]);

  const menuObject: { [key: string]: JSX.Element } = {
    ['성경']: (
      <ScrollView style={{ backgroundColor: color.white }} scrollEventThrottle={1} ref={scrollRef}>
        <Advertisting data={imgData} isValidating={isValidating} type="img" />
        <BibleSubPage {...{ chapterState, markData }} />
      </ScrollView>
    ),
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
      isEmpty(textState.value) ? onWarringOpen() : onOpen();
    },
    ['형광펜']: () => {
      setVectorType('형광펜');
      isEmpty(textState.value) ? onWarringOpen() : onOpen();
    },
    ['취소']: () => {
      dispatch(menuSlice.actions.reset());
    },
  };

  return (
    <>
      {Alert}
      <HighLightModal
        type={vectorType}
        markData={markData}
        isOpen={isOpen}
        onClose={onClose}
        onTrigger={() => setTrigger((pre) => pre + 1)}
      />
      <NoteModal
        {...{ pageName: '말씀 노트', menuState, textState, verseName: name, chapterState }}
      />
      <SectionHeaderLayout
        {...{
          ...(Object.keys(menuObject)[menuIndex] === '성경' && { bibleMenu: menuState }),
          name: name,
          type: 'drawer',
          darkmode: false,
          list: vector ? Object.keys(vectorObject) : Object.keys(menuObject),
          index: menuIndex,
          onPress: vector
            ? (index: number) => Object.values(vectorObject)[index](index)
            : (index: number) => setMenuIndex(index),
          advertise: false,
        }}
      />

      {menuObject[Object.keys(menuObject)[menuIndex]]}
      {sound ? <PlayFooterLayout {...{ chapterState }} /> : <FooterLayout />}
    </>
  );
}
