import { useDisclose } from 'native-base';
import FooterLayout from '../../layout/footer/footer';
import { useCallback, useEffect, useState } from 'react';
import BibleSubPage from './_side/bible';
import { useDispatch, useSelector, shallowEqual } from 'react-redux';
import PlayFooterLayout from '../../layout/footer/playFooter';
import { bibleTextSlice, menuSlice } from '../../../provider/redux/slice';
import NoteModal from '../../modal/note';
import { BibleStep } from '../../../utils/define';
import { useNativeNavigation } from '../../../hooks';
import {
  bibleSetting,
  BIBLE_MESSAGE,
  color,
  fetchSql,
  BibleNewDB
} from '../../../utils';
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
import { gFloating } from '../../../constant/global';

export default function BibleScreen() {
  const [menuIndex, setMenuIndex] = useState<number>(0);

  const [vectorType, setVectorType] = useState<'형광펜' | '북마크'>('형광펜');
  const { isOpen, onOpen, onClose } = useDisclose();

  const mapState = (state: combineType) => ({
    menuState: state.menu as menuStateType,
    textState: state.bible as bibleTextType
  });

  const { menuState, textState } = useSelector(mapState, shallowEqual);

  const BOOK = defaultStorage.getNumber('bible_book') ?? 1;
  const JANG = defaultStorage.getNumber('bible_jang') ?? 1;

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

  return (
    <>
      {Alert}
      {/* {vectorType === '북마크' ? (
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
      )} */}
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
          <BibleSubPage {...{ BOOK, JANG, markData }} />
          {sound && <PlayFooterLayout onTrigger={handleUpdateData} />}
        </>
      ) : (
        <OtherPage uri={MenusRenderIndex()} />
      )}

      {!sound && <FooterLayout />}
      <FloatingActionContainer
        BOOK={BOOK}
        JANG={JANG}
        handleUpdateData={handleUpdateData}
      />
    </>
  );
}

const FloatingActionContainer = ({ BOOK, JANG, handleUpdateData }: any) => {
  const isFloating = useSelector(
    (state: any) => state.bibleMenu.firstRead,
    (left, right) => left.firstRead !== right.firstRead
  );
  const totaljul = useSelector(
    (state: any) => state.bibleMenu.jul,
    (left, right) => left.jul !== right.jul
  );
  const disClose = useDisclose();
  const [open, setOpen] = useState(0);

  return (
    <>
      <BookMarkModal
        BOOK={BOOK}
        JANG={JANG}
        markData={totaljul}
        isOpen={open}
        onClose={() => setOpen(0)}
        onTrigger={() => handleUpdateData()}
      />
      <BookLightModal
        BOOK={BOOK}
        JANG={BOOK}
        markData={totaljul}
        isOpen={open}
        onClose={() => setOpen(0)}
        onTrigger={() => handleUpdateData()}
      />

      {isFloating && (
        <FloatingAction
          position="right"
          distanceToEdge={{ vertical: 80, horizontal: 30 }}
          // actionsPaddingTopBottom={}
          tintColor={color.bible}
          // visible={false}
          showBackground={false}
          color={'rgba(42,193,188,0.6)'}
          actions={gFloating}
          onPressItem={(text) => {
            text === '북마크' && setOpen(1);
            text === '형광펜' && setOpen(2);
            usebibleFloating(
              text as string,
              BOOK,
              JANG,
              totaljul,
              handleUpdateData,
              disClose
            );
            console.log(`selected button: ${text}`);
          }}
        />
      )}
    </>
  );
};

const usebibleFloating = (
  text: string,
  book: any,
  jang: any,
  totaljul: any,
  handleUpdateData: any,
  disClose: any
) => {
  const { isOpen, onOpen, onClose } = disClose;

  switch (text) {
    case '복사':
      onCopy(getBibleSettingData(book, jang, totaljul));
      break;
    case '공유':
      onShare(getBibleSettingData(book, jang, totaljul));
      break;
    case '북마크':
      console.log('active :::');
      return (
        <BookMarkModal
          BOOK={Number(book)}
          JANG={Number(jang)}
          markData={totaljul}
          isOpen={isOpen}
          onClose={onClose}
          onTrigger={() => handleUpdateData()}
        />
      );
    case '형광펜':
      return (
        <BookLightModal
          BOOK={Number(book)}
          JANG={Number(jang)}
          markData={totaljul}
          isOpen={isOpen}
          onClose={onClose}
          onTrigger={() => handleUpdateData()}
        />
      );
    // case '말씀노트':
    //   return (
    //     <NoteModal
    //       {...{
    //         pageName: '말씀 노트',
    //         menuState,
    //         textState,
    //         verseName: bibleName
    //       }}
    //     />
    //   )
    default:
      break;
  }
};

//const sqlQuery = `SELECT jul,  FROM bible_1 WHERE jang = ${jang} jul in (1, 2) order by jul ;  //북장에서 북마크 형광펜 둘다 가져오기
//const sqlQuery = `SELECT jul, title, color, bible FROM bible_setting WHERE type in (1, 2) and book =${book} and jang = ${jang};`;  //북장에서 북마크 형광펜 둘다 가져오기
const getBibleSettingData = async (
  book: number,
  jang: number,
  totaljul: number[]
) => {
  const sqlQuery = `SELECT jul, content FROM bible_${book} WHERE jang = ${jang} and jul in (${totaljul.join(
    ','
  )}) order by jul;`;
  try {
    const result = await fetchSql(BibleNewDB, sqlQuery, []);
    return String(result.map(({ jul, content }: any) => `${jul} ${content}`));
  } catch (err) {
    return console.log(err);
  }
};

const onCopy = async (txt: string | any) => {
  try {
    Clipboard.setString(`${await txt}`);
    return Toast.show({
      type: 'success',
      text1: '복사했습니다.'
    });
    // dispatch(bibleTextSlice.actions.reset());
  } catch (error) {
    return Toast.show({
      type: 'error',
      text1: '실패했습니다.'
    });
  }
};

const onShare = async (txt: string | any) => {
  Share.share({
    message: `${await txt}`
  });
};
