import { useState } from 'react';
import { Box, Button, Center, HStack, Text, View } from 'native-base';
import { useBaseStyle, useNativeNavigation } from '../../../hooks';
import { BibleStep } from '../../../utils/define';
import BibleFlatList from '../../section/flatList';
import NumberList from '../../section/numberList';
import BackHeaderLayout from '../../layout/header/backHeader';
import { defaultStorage } from '../../../utils/mmkv';
import { FlashList } from '@shopify/flash-list';
import { TouchableOpacity } from 'react-native';
import { bibleSetting, fetchSql } from '../../../utils';
import { isEmpty } from 'lodash';

const RenderItems =
  ({
    book,
    title,
    length,
    onNavigate,
    read
  }: {
    book: number; title: string; length: number; onNavigate: any; read: any
  }) => {
    const onReadStyle = (book: number, jang: number) => {
      if (isEmpty(read)) {
        return {};
      }

      const checked = read?.find(
        (data: any) => data.book === book && data.jang === jang
      );

      if (checked) {
        return {
          color: '#2AC1BC'
        };
      } else {
        return {
          color: '#000'
        };
      }
    };

    return (
      <>
        <Center>
          <Text
            fontSize={'18px'}
            fontWeight={'bold'}
            marginTop={5}
            marginBottom={5}
            key={title}
          >
            {title}
          </Text>
        </Center>
        <View
          style={{
            flexDirection: 'row',
            flexWrap: 'wrap',
            width: '100%',
            padding: 12
          }}
        >
          {Array.from({ length }).map((_, index) => (
            <TouchableOpacity
              key={index * 11}
              activeOpacity={0.1}
              style={{
                width: 40,
                height: 30,
                borderRadius: 30
              }}
              onPress={() => onNavigate(book, index + 1)}
            >
              <Text
                textAlign={'center'}
                style={onReadStyle(book, index + 1)}
                fontSize={15}
              >
                {index + 1}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </>
    );
  }

export function ChapterScreen2() {
  const { color } = useBaseStyle();
  const { navigation } = useNativeNavigation();
  const [read, setRead] = useState([])

  const BOOK = defaultStorage.getNumber('bible_book_connec') ?? 1

  const selecBook = (BOOK: number) => {
    if (BOOK === 1) return '1,2'
    else if (BOOK === 66) return '65,66'
    else return `${BOOK - 1},${BOOK},${BOOK + 1}`
  }

  const testSql = `SELECT * FROM reading_table WHERE read = 'true' and book in(${selecBook(BOOK)})`
  fetchSql(bibleSetting, testSql, []).then((res) => setRead(res))

  const onNavigate = (book: number, jang: number) => {
    defaultStorage.set('bible_book_connec', book);
    defaultStorage.set('bible_jang_connec', jang);

    navigation.navigate(
      'BibleConectionScreen',
      {}
    );
  };

  return (
    <>
      <BackHeaderLayout title="성경일독" />
      <FlashList
        renderItem={({ item }) => {
          return (
            <RenderItems
              key={item?.name}
              book={item?.index}
              length={item?.count}
              title={item?.name}
              onNavigate={onNavigate}
              read={read}
            />
          );
        }}
        showsHorizontalScrollIndicator={true}
        estimatedItemSize={66}
        data={[BibleStep[BOOK! - 2], BibleStep[BOOK! - 1], BibleStep[BOOK!]]}
      />
    </>
  );
}

export default function ChapterScreen() {
  const [menuIndex, setMenuIndex] = useState<number>(0);
  const { color } = useBaseStyle();
  const BOOK = defaultStorage.getNumber('bible_book') ?? 1;

  const onPressBook = (index: number, active: number) => {
    setMenuIndex(active);
    defaultStorage.set('bible_book', index + 1);
  };

  const pressBible = () => {
    setMenuIndex(0);
  };

  const pressJang = () => {
    setMenuIndex(1);
  };

  return (
    <>
      <BackHeaderLayout title="목차 선택" />
      <HStack alignItems="center">
        <Button
          w={`50%`}
          fontWeight={100}
          _pressed={{ bg: color.white }}
          bg={
            menuIndex === 0
              ? `${color.bible}:alpha.0`
              : `${color.white}:alpha.0`
          }
          onPress={() => pressBible()}
        >
          <Text
            style={{
              color: menuIndex === 0 ? color.white : color.gray1
            }}
            fontSize={16}
            fontWeight={100}
          >
            성경
          </Text>
        </Button>
        <Button
          w={`50%`}
          _pressed={{ bg: color.white }}
          bg={
            menuIndex === 1
              ? `${color.bible}:alpha.0`
              : `${color.white}:alpha.0`
          }
          onPress={() => pressJang()}
        >
          <Text
            style={{
              color: menuIndex === 1 ? color.white : color.gray1
            }}
            fontSize={16}
            fontWeight={100}
          >
            장
          </Text>
        </Button>
      </HStack>
      <Box
        h={'100%'}
        bg={color.white}
        borderTopWidth="1"
        borderColor={color.status}
        safeAreaBottom={true}
      >
        {menuIndex === 0 && <BibleFlatList onPress={onPressBook} />}
        {menuIndex === 1 && BOOK && (
          <NumberList
            count={BibleStep[BOOK - 1].count}
            bookNumber={BOOK}
            setActive={setMenuIndex}
          />
        )}
      </Box>
    </>
  );
}
