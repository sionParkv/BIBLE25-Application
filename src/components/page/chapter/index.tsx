import { useState } from 'react';
import SectionHeaderLayout from '../../layout/header/sectionHeader';
import { Box, Button, HStack, Text } from 'native-base';
import { useBaseStyle } from '../../../hooks';
import { BibleStep } from '../../../utils/define';
import BibleFlatList from '../../section/flatList';
import NumberList from '../../section/numberList';
import BackHeaderLayout from '../../layout/header/backHeader';
import { defaultStorage } from '../../../utils/mmkv';

export function ChapterScreen2() {
  const [menuIndex, setMenuIndex] = useState<number>(0);
  const { color } = useBaseStyle();
  const BOOK = defaultStorage.getNumber('bible_book');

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

  // ! 뒤로 가기 즉 캔슬 할 때 index 0 으로 수정 필요

  return (
    <>
      <BibleFlatList onPress={onPressBook} />
    </>
  );
}

export default function ChapterScreen() {
  const [menuIndex, setMenuIndex] = useState<number>(0);
  const { color } = useBaseStyle();
  const BOOK = defaultStorage.getNumber('bible_book');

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

  // ! 뒤로 가기 즉 캔슬 할 때 index 0 으로 수정 필요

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
