import { Box, Button, HStack, IconButton, Text } from 'native-base';
import { useEffect, useRef, useState } from 'react';
import AntDesignIcon from 'react-native-vector-icons/AntDesign';
import { useBaseStyle, useNativeNavigation, useSqlite } from '../../../hooks';
import { useDispatch, useSelector } from 'react-redux';
import { bibleTextSlice } from '../../../provider/redux/slice';
import { bibleSetting, defineSQL, fetchSql } from '../../../utils';
import { BibleStep } from '../../../utils/define';
import { defaultStorage } from '../../../utils/mmkv';

export default function PageBar() {
  const { color } = useBaseStyle();

  const [read, setRead] = useState<boolean>(false);

  const { route } = useNativeNavigation();

  const BOOK = defaultStorage.getNumber('bible_book') ?? 1;
  const JANG = defaultStorage.getNumber('bible_jang') ?? 1;

  const dispatch = useDispatch();

  useEffect(() => {
    const settingSelectSql = `${defineSQL(['read'], 'SELECT', 'reading_table', {
      WHERE: { BOOK: '?', JANG: '?' }
    })}`;

    fetchSql(bibleSetting, settingSelectSql, [BOOK, JANG], 0).then(
      (res: any) => {
        res !== undefined ? setRead(JSON.parse(res.read)) : setRead(false);
      }
    );

    return () => {};
  }, [BOOK, JANG]);

  const onReadPress = async () => {
    const settingSelectSql = `${defineSQL(['read'], 'SELECT', 'reading_table', {
      WHERE: { BOOK: '?', JANG: '?' }
    })}`;

    const settingInserttSql = `${defineSQL(
      ['book', 'jang', 'read', 'time'],
      'INSERT',
      'reading_table',
      {}
    )}`;

    const settingUpdatetSql = `${defineSQL(
      ['read', 'time'],
      'UPDATE',
      'reading_table',
      {
        WHERE: { BOOK, JANG }
      }
    )}`;

    const result = await fetchSql(
      bibleSetting,
      settingSelectSql,
      [BOOK, JANG],
      0
    );

    result
      ? await fetchSql(bibleSetting, settingUpdatetSql, [
          String(!read),
          String(new Date())
        ])
      : await fetchSql(bibleSetting, settingInserttSql, [
          BOOK,
          JANG,
          String(!read),
          String(new Date())
        ]);
    setRead(!read);
  };

  const onPressforward = async (jang: number) => {
    if (Number(BOOK) === 1 && jang === 0) {
      return;
    } else if (jang === 0) {
      defaultStorage.set('bible_book', Number(BOOK) - 1);
      defaultStorage.set('bible_jang', BibleStep[Number(BOOK) - 2].count);

      // dispatch(
      //   indexSlice.actions.change({
      //     BOOK: Number(BOOK) - 1,
      //     JANG: BibleStep[Number(BOOK) - 2].count
      //   })
      // );
      dispatch(bibleTextSlice.actions.reset());
    } else {
      defaultStorage.set('bible_book', BOOK);
      defaultStorage.set('bible_jang', jang);
      // dispatch(indexSlice.actions.change({ BOOK: BOOK, JANG: jang }));

      dispatch(bibleTextSlice.actions.reset());
    }
  };
  const onPressNext = (jang: number) => {
    if (jang < BibleStep[Number(BOOK) - 1].count) {
      defaultStorage.set('bible_book', BOOK + 1);
      defaultStorage.set('bible_jang', jang);

      //dispatch(indexSlice.actions.change({ BOOK: BOOK, JANG: jang }));

      dispatch(bibleTextSlice.actions.reset());
    } else if (jang >= BibleStep[Number(BOOK) - 1].count) {
      defaultStorage.set('bible_book', BOOK + 1);
      defaultStorage.set('bible_jang', 1);

      //dispatch(indexSlice.actions.change({ BOOK: BOOK + 1, JANG: 1 }));

      dispatch(bibleTextSlice.actions.reset());
    } else {
    }
  };
  return (
    <HStack
      w={'100%'}
      h={'10'}
      flexDirection={'row'}
      justifyContent={'space-between'}
      //bg={color.white}
      bg={'rgba(255, 255, 255, 0.1)'}
      //opacity={0.5}
    >
      <IconButton
        onPress={() => onPressforward(Number(JANG) - 1)}
        icon={<AntDesignIcon name="caretleft" size={20} color={color.black} />}
      />
      {route.params?.show && (
        <Button
          alignSelf={'center'}
          borderRadius="full"
          bg={read ? color.bible : color.gray4}
          fontSize={12}
          _pressed={{}}
          _hover={{}}
          width={'120px'}
          height={'30px'}
          onPress={onReadPress}
          padding={0}
        >
          <Text color={read ? color.white : color.black} fontSize={'10px'}>
            {read ? '안읽음 체크' : '읽었음 체크'}
          </Text>
        </Button>
      )}

      <IconButton
        onPress={() => onPressNext(Number(JANG) + 1)}
        icon={<AntDesignIcon name="caretright" size={20} color={color.black} />}
      />
    </HStack>
  );
}
