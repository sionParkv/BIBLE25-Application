import { useDisclose } from 'native-base';
import FooterLayout from '../../layout/footer/footer';
import { useCallback, useEffect, useState } from 'react';
import BibleConectionSubPage from './_side/bible_conec';
import { useDispatch, useSelector, shallowEqual } from 'react-redux';
import PlayFooterLayout from '../../layout/footer/playFooter';
import { bibleTextSlice, menuSlice } from '../../../provider/redux/slice';
import NoteModal from '../../modal/note';
import { BibleStep } from '../../../utils/define';
import { useNativeNavigation } from '../../../hooks';
import { bibleSetting, BIBLE_MESSAGE, color, fetchSql } from '../../../utils';
import useAlert from '../../../hooks/modal/useAlert';
import { isEmpty } from 'lodash';
import SectionBibleHeaderLayout from '../../layout/header/sectionBibleHeader';
import { Share, StyleSheet, View } from 'react-native';
import Clipboard from '@react-native-clipboard/clipboard';
import { Toast } from 'react-native-toast-message/lib/src/Toast';
import BookMarkModal from '../../modal/bookMarkModal';
import BookLightModal from '../../modal/bookLightModal';
import { defaultStorage } from '../../../utils/mmkv';
import BibleList from '../../section/bibleList/index';
import useSWR from 'swr';
import OtherPage from './_side/other';
import { FloatingAction } from 'react-native-floating-action';
import { actions } from '../../../constant/global';

export default function BibleConectionScreen() {
  const [menuIndex, setMenuIndex] = useState<number>(0);

  const [vectorType, setVectorType] = useState<'형광펜' | '북마크'>('형광펜');
  const { isOpen, onOpen, onClose } = useDisclose();

  const mapState = (state: combineType) => ({
    menuState: state.menu as menuStateType,
    textState: state.bible as bibleTextType
  });

  const { menuState, textState } = useSelector(mapState, shallowEqual);

  const BOOK = defaultStorage.getNumber('bible_book_connec') ?? 1;
  const JANG = defaultStorage.getNumber('bible_jang_connec') ?? 1;

  const { route } = useNativeNavigation();

  const { Alert, onOpen: onWarringOpen } = useAlert({
    title: BIBLE_MESSAGE[0].kor
  });

  const { vector } = menuState.option;

  const [sound, setSound] = useState(false);

  const bibleName = `${BibleStep?.[BOOK - 1]?.name} ${JANG}장` ?? '';

  const dispatch = useDispatch();

  const selectSql = `SELECT type, color, jul FROM 'bible_setting'
  WHERE book = ${BOOK} and jang = ${JANG}`;

  const fetcher = async (url: string) => {
    const data = await fetchSql(bibleSetting, url, []);

    return data;
  };

  const { data: markData, mutate } = useSWR(selectSql, fetcher);

  useEffect(() => {
    route.params?.show && setMenuIndex(0);
    /* defaultStorage.set('bible_book', 1);
    defaultStorage.set('bible_jang', 1); */
  }, [route]);

  const handleUpdateData = useCallback(async () => {
    const data = await fetchSql(bibleSetting, selectSql, []);

    mutate(selectSql, data);
  }, [BOOK, JANG]);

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

  const MenusRenderIndex = useCallback(() => {
    switch (menuIndex) {
      case 1:
        return `${process.env.WEB_WIEW_BASE_URL}/bible/study?book=${BOOK}&jang=${JANG}`;
      case 2:
        return `${process.env.WEB_WIEW_BASE_URL}/bible/note?book=${BOOK}&jang=${JANG}`;
      case 3:
        return `${process.env.WEB_WIEW_BASE_URL}/bible/mook?book=${BOOK}&jang=${JANG}`;
      case 4:
        return `${process.env.WEB_WIEW_BASE_URL}/bible/qa?book=${BOOK}&jang=${JANG}`;
      case 5:
        return `${process.env.WEB_WIEW_BASE_URL}/bible/photo?book=${BOOK}&jang=${JANG}`;
      default:
        return '';
    }
  }, [menuIndex, BOOK, JANG]);
  /* 어제 작업  */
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
          onTrigger={() => handleUpdateData()}
        />
      ) : (
        <BookLightModal
          BOOK={Number(BOOK)}
          JANG={Number(JANG)}
          markData={markData}
          isOpen={isOpen}
          onClose={onClose}
          onTrigger={() => handleUpdateData()}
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
          open: sound,
          setOpen: setSound,
          name: bibleName,
          darkmode: false
        }}
      />

      <BibleList
        vector={vector}
        menuIndex={menuIndex}
        onPress={vector ? onVectorPress : onMenuPress}
      />

      {menuIndex === 0 ? (
        <>
          <BibleConectionSubPage {...{ BOOK, JANG, markData }} />
          {sound && <PlayFooterLayout onTrigger={handleUpdateData} />}
        </>
      ) : (
        <OtherPage uri={MenusRenderIndex()} />
      )}

      {!sound && <FooterLayout />}
      {textState.value.length > 0 && (
        <FloatingAction
          position="right"
          color={color.bible}
          actions={actions}
          onPressItem={(name) => {
            console.log(`selected button: ${name}`);
          }}
        />
      )}
    </>
  );
}
