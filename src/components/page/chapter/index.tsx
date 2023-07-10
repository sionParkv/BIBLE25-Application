import { useState } from 'react';
import SectionHeaderLayout from '../../layout/header/sectionHeader';
import { Box, Button, HStack, Text } from 'native-base';
import { useBaseStyle } from '../../../hooks';
import { BibleStep } from '../../../utils/define';
import BibleFlatList from '../../section/flatList';
import NumberList from '../../section/numberList';
import BackHeaderLayout from '../../layout/header/backHeader';
import { defaultStorage } from '../../../utils/mmkv';

export default function ChapterScreen() {
  const [menuIndex, setMenuIndex] = useState<number>(0);
  const [selectBook, setSelectBook] = useState<number>(0);

  const { color } = useBaseStyle();

  const onPressBook = (index: number, active: number) => {
    setSelectBook(index);
    setMenuIndex(active);
    defaultStorage.set('bible_book', index + 1);
  };

  const menuObject = [
    <BibleFlatList onPress={onPressBook} />,
    <NumberList
      count={BibleStep[selectBook].count}
      bookNumber={selectBook + 1}
      setActive={setMenuIndex}
    />
  ];

  // ! 뒤로 가기 즉 캔슬 할 때 index 0 으로 수정 필요

  const BOOK = defaultStorage.getNumber('bible_book');

  return (
    <>
      <BackHeaderLayout title="목차 선택" />
      <HStack alignItems="center">
        <Button
          w={`50%`}
          borderRadius={'none'}
          fontWeight={900}
          bg={color.white}
          fontSize={13}
        >
          <Text
            style={{
              color: menuIndex === 0 ? color.bible : color.black
            }}
            fontSize={13}
          >
            성경
          </Text>
        </Button>
        <Button
          w={`50%`}
          borderRadius={'none'}
          fontWeight={900}
          bg={color.white}
          fontSize={13}
        >
          <Text
            style={{
              color: menuIndex === 1 ? color.bible : color.black
            }}
            fontSize={13}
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
            count={BibleStep[selectBook].count}
            bookNumber={BOOK}
            setActive={setMenuIndex}
          />
        )}
      </Box>
    </>
  );
}
