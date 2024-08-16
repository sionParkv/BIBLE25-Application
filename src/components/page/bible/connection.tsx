import Clipboard from '@react-native-clipboard/clipboard';
import { useIsFocused } from '@react-navigation/native';
import { useLayoutEffect, useState } from 'react';
import { Platform, Share, View } from 'react-native';
import { FloatingAction } from 'react-native-floating-action';
import { Toast } from 'react-native-toast-message/lib/src/Toast';
import { useDispatch, useSelector } from 'react-redux';
import useSWR from 'swr';
import { gFloating } from '../../../constant/global';
import useWebview from '../../../hooks/webview/useWebview';
import { bibleSelectSlice } from '../../../provider/redux/slice';
import { BibleNewDB, bibleSetting, color, fetchSql } from '../../../utils';
import { BibleStep } from '../../../utils/define';
import { defaultStorage } from '../../../utils/mmkv';
import FooterLayout from '../../layout/footer/footer';
import IllDocPlayFooterLayout from '../../layout/footer/illDocPlayFooter';
import IllDocBibleHeaderLayout from '../../layout/header/illDocBibleHeader';
import BookLightModal from '../../modal/bookLightModal';
import BookMarkModal from '../../modal/bookMarkModal';
import { MalsumNoteModal } from '../../modal/note';
import BibleConectionSubPage from './_side/bible_conec';

export default function BibleConectionScreen() {
  const BOOK = useSelector(
    (state: any) => state.illDoc.book,
    (left, right) => left.book !== right.book
  );
  const JANG = useSelector(
    (state: any) => state.illDoc.jang,
    (left, right) => left.jang !== right.jang
  );

  const bibleName = `${BibleStep?.[BOOK - 1]?.name} ${JANG}장` ?? '';
  const selectSql = `SELECT type, color, jul FROM 'bible_setting'
  WHERE book = ${BOOK} and jang = ${JANG}`;

  const isFocused = useIsFocused();

  const [sound, setSound] = useState(false);

  const fetcher = async (url: string) => {
    const data = await fetchSql(bibleSetting, url, []);

    return data;
  };

  const { data: markData, mutate } = useSWR(selectSql, fetcher);

  console.log(markData, 'datadatadata :::');

  const handleUpdateData = async () => {
    const data = await fetchSql(bibleSetting, selectSql, []);

    mutate(selectSql, data);
  };

  useLayoutEffect(() => {
    if (isFocused) {
      handleUpdateData();
    }
  }, [isFocused]);

  const { WebView, isNetWork } = useWebview({
    uri: 'https://bible25frontend.givemeprice.co.kr/bible'
  });

  return (
    <>
      <IllDocBibleHeaderLayout
        {...{
          open: sound,
          setOpen: setSound,
          name: bibleName,
          darkmode: false
        }}
      />

      <BibleConectionSubPage {...{ BOOK, JANG, markData }} />
      {!sound && <FooterLayout />}
      <IllDocPlayFooterLayout onTrigger={handleUpdateData} openSound={sound} />
      <FloatingActionContainer
        BOOK={BOOK}
        JANG={JANG}
        handleUpdateData={handleUpdateData}
      />
      <View style={{ width: 0, display: 'none' }}>{WebView}</View>
    </>
  );
}

const FloatingActionContainer = ({ BOOK, JANG, handleUpdateData }: any) => {
  const fontStyle = JSON.parse(defaultStorage.getString('fontStyle') ?? '');
  const dispatch = useDispatch();
  const [open, setOpen] = useState(0);
  const isFloating = useSelector(
    (state: any) => state.bibleMenu.firstRead,
    (left, right) => left.firstRead !== right.firstRead
  );
  const totaljul = useSelector(
    (state: any) => state.bibleMenu.jul,
    (left, right) => left.jul !== right.jul
  );

  return (
    <>
      <MalsumNoteModal
        open={open}
        close={() => setOpen(0)}
        BOOK={BOOK}
        JANG={JANG}
      />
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
        JANG={JANG}
        markData={totaljul}
        isOpen={open}
        onClose={() => setOpen(0)}
        onTrigger={() => handleUpdateData()}
      />
      {isFloating && (
        <FloatingAction
          position="right"
          distanceToEdge={{ vertical: 80, horizontal: 30 }}
          showBackground={false}
          color={
            fontStyle.julColor === color.bible
              ? 'rgba(42,193,188,0.8)'
              : 'rgba(100,100,100,0.6)'
          }
          buttonSize={45}
          actions={gFloating}
          onPressItem={(text) => {
            usebibleFloating(
              text as string,
              BOOK,
              JANG,
              totaljul,
              dispatch,
              setOpen
            );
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
  dispatch: any,
  setOpen: any
) => {
  switch (text) {
    case '복사':
      onCopy(getBibleSettingData(book, jang, totaljul));
      return dispatch(bibleSelectSlice.actions.reset());
    case '공유':
      onShare(getBibleSettingData(book, jang, totaljul));
      return dispatch(bibleSelectSlice.actions.reset());
    case '북마크':
      return setOpen(1);
    case '형광펜':
      return setOpen(2);
    case '말씀노트':
      return setOpen(3);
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
  let sqlQuery;

  const mmkv = defaultStorage.getString('bibleNames');

  if (mmkv) {
    sqlQuery = `SELECT jul, content FROM bible_${book} WHERE  type in(${JSON.parse(
      mmkv
    )
      .map((val: string) => (val = "'" + val + "'"))
      .join(',')}) and jang = ${jang} and jul in (${totaljul.join(
      ','
    )}) order by jul;`;
  } else {
    sqlQuery = `SELECT jul, content FROM bible_${book} WHERE  type = "nkrv" and jang = ${jang} and jul in (${totaljul.join(
      ','
    )}) order by jul;`;
  }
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
    message:
      Platform.OS === 'ios'
        ? `${await txt}
      https://apps.apple.com/kr/app/바이블25/id814929019`
        : `${await txt}
      https://play.google.com/store/search?q=바이블25&c=apps&hl=ko-KR
      `
  });
};
