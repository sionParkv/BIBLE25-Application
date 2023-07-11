import { useDisclose } from 'native-base';
import FooterLayout from '../../layout/footer/footer';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import BibleSubPage from './_side/bible';
import StudySubPage from './_side/study';
import CoreSubPage from './_side/core';
import ContemplationSubPage from './_side/contem';
import QaSubPage from './_side/qa';
import PhotoSubPage from './_side/photo';
import { useDispatch, useSelector } from 'react-redux';
import PlayFooterLayout from '../../layout/footer/playFooter';
import { bibleTextSlice, menuSlice } from '../../../provider/redux/slice';
import NoteModal from '../../modal/note';
import { BibleStep } from '../../../utils/define';
import { useNativeNavigation } from '../../../hooks';
import { bibleSetting, BIBLE_MESSAGE, fetchSql } from '../../../utils';
import useAlert from '../../../hooks/modal/useAlert';
import { isEmpty } from 'lodash';
import SectionBibleHeaderLayout from '../../layout/header/sectionBibleHeader';
import { FlatList, Share } from 'react-native';
import Clipboard from '@react-native-clipboard/clipboard';
import { Toast } from 'react-native-toast-message/lib/src/Toast';
import BookMarkModal from '../../modal/bookMarkModal';
import BookLightModal from '../../modal/bookLightModal';
import { defaultStorage } from '../../../utils/mmkv';
import BibleList from '../../section/bibleList/index';

export default function BibleScreen() {
  const [menuIndex, setMenuIndex] = useState<number>(0);

  const scrollRef = useRef<FlatList>(null);

  const [vectorType, setVectorType] = useState<'형광펜' | '북마크'>('형광펜');
  const [markData, setSetMarkData] = useState<any[]>([]);
  const { isOpen, onOpen, onClose } = useDisclose();

  //형광펜 등 사용자 정보 변경시 다시 리플레쉬
  const [tigger, setTrigger] = useState<number>(1);

  const mapState = (state: combineType) => ({
    menuState: state.menu as menuStateType,
    // chapterState: state.index as indexStateType,
    textState: state.bible as bibleTextType
    //chapterState: state.index as indexStateType,
  });

  const { menuState, textState } = useSelector(mapState);

  const BOOK = defaultStorage.getNumber('bible_book') ?? 1;
  const JANG = defaultStorage.getNumber('bible_jang') ?? 1;

  const { route } = useNativeNavigation();

  const { Alert, onOpen: onWarringOpen } = useAlert({
    title: BIBLE_MESSAGE[0].kor
  });

  const { sound, vector } = menuState.option;
  const bibleName = `${BibleStep[BOOK - 1].name} ${JANG}장`;

  /* const { BOOK, JANG } = chapterState; */

  const dispatch = useDispatch();

  useEffect(() => {
    setTrigger((pre) => pre + 1);
    route.params?.show && setMenuIndex(0);
    route.params?.sound &&
      dispatch(
        menuSlice.actions.change({ option: { ...menuState, sound: true } })
      );
  }, [route]);

  useMemo(() => {
    const selectSql = `SELECT type, color, jul FROM 'bible_setting'
      WHERE book = ${BOOK} and jang = ${JANG}`;

    tigger &&
      fetchSql(bibleSetting, selectSql, []).then((res: any) => {
        setSetMarkData(res);
      });
  }, [tigger]);

  const onMenuPress = useCallback(
    (index: number) => {
      setMenuIndex(index);
    },
    [menuIndex]
  );

  const onVectorPress = useCallback(
    (index: number) => {
      switch (index) {
        case 0:
          const onShare = () => {
            const copy = textState.value.map(
              ({ content, jul }) => `${jul} ${content}`
            );
            Share.share({
              message: `${copy}`
            });
            dispatch(bibleTextSlice.actions.reset());
          };

          isEmpty(textState.value) ? onWarringOpen() : onShare();
          break;
        case 1:
          const onCopy = () => {
            try {
              const copy = textState.value.map(
                ({ content, jul }) => `${jul} ${content}`
              );
              Clipboard.setString(`${copy}`);
              Toast.show({
                type: 'success',
                text1: '복사했습니다.'
              });
              dispatch(bibleTextSlice.actions.reset());
            } catch (error) {
              Toast.show({
                type: 'error',
                text1: '실패했습니다.'
              });
              console.log(error);
            }
          };
          isEmpty(textState.value) ? onWarringOpen() : onCopy();
          break;
        case 2:
          setVectorType('북마크');
          isEmpty(textState.value) ? onWarringOpen() : onOpen();
          break;
        case 3:
          setVectorType('형광펜');
          isEmpty(textState.value) ? onWarringOpen() : onOpen();
          break;
        case 4:
          dispatch(menuSlice.actions.reset());
          break;
        default:
          break;
      }
    },
    [menuIndex, textState]
  );

  const MenusRenderComponent = useCallback(() => {
    switch (menuIndex) {
      case 0:
        return <BibleSubPage {...{ BOOK, JANG, markData, scrollRef }} />;
      case 1:
        return <StudySubPage />;
      case 2:
        return <CoreSubPage />;
      case 3:
        return <ContemplationSubPage />;
      case 4:
        return <QaSubPage />;
      case 5:
        return <PhotoSubPage />;

      default:
        return <></>;
    }
  }, [menuIndex, BOOK, JANG, markData, scrollRef]);

  return (
    <>
      {Alert}
      {vectorType === '북마크' ? (
        <BookMarkModal
          BOOK={Number(BOOK)}
          JANG={Number(JANG)}
          markData={markData}
          isOpen={isOpen}
          onClose={onClose}
          onTrigger={() => setTrigger((pre) => pre + 1)}
        />
      ) : (
        <BookLightModal
          BOOK={Number(BOOK)}
          JANG={Number(JANG)}
          markData={markData}
          isOpen={isOpen}
          onClose={onClose}
          onTrigger={() => setTrigger((pre) => pre + 1)}
        />
      )}
      <NoteModal
        {...{
          pageName: '말씀 노트',
          menuState,
          textState,
          verseName: bibleName
        }}
      />
      <SectionBibleHeaderLayout
        {...{
          name: bibleName,
          darkmode: false
        }}
      />

      <BibleList
        vector={vector}
        menuIndex={menuIndex}
        onPress={vector ? onVectorPress : onMenuPress}
      />
      <MenusRenderComponent />
      {/* {menuIndex === 0 && <BibleSubPage {...{ BOOK, JANG, markData, scrollRef }} />}
      {menuIndex === 1 && <StudySubPage />}
      {menuIndex === 2 && <CoreSubPage />}
      {menuIndex === 3 && <ContemplationSubPage />}
      {menuIndex === 4 && <QaSubPage />}
      {menuIndex === 5 && <PhotoSubPage />} */}

      <PlayFooterLayout {...{ schecked: sound }} />
      {!sound && <FooterLayout />}
    </>
  );
}
