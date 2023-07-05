import { useState } from 'react';
import SectionHeaderLayout from '../../layout/header/sectionHeader';
import { Box, Pressable } from 'native-base';
import { useBaseStyle } from '../../../hooks';
import { BibleStep } from '../../../utils/define';
import BibleFlatList from '../../section/flatList';
import NumberList from '../../section/numberList';
import { Text } from 'react-native';

export default function ChapterScreen() {
  const [menuIndex, setMenuIndex] = useState<number>(0);
  const [selectBook, setSelectBook] = useState<number>(0);
  const [click, setClick] = useState<boolean>(false);

  const { color } = useBaseStyle();

  const onPressBook = (index: number, active: number) => {
    setSelectBook(index);
    setMenuIndex(active);
  };

  const menuObject = [
    <BibleFlatList onPress={onPressBook} />,
    <NumberList
      count={BibleStep[selectBook].count}
      bookNumber={selectBook + 1}
      setActive={setMenuIndex}
    />
  ];

  return (
    <>
      <SectionHeaderLayout
        {...{
          name: '목차 선택',
          type: 'back',
          darkmode: false,
          list: ['성경', '장'],
          index: menuIndex,
          onPress: (index) => { setMenuIndex(index) }
        }}
      />
      <Box
        h={'100%'}
        bg={color.white}
        borderTopWidth="1"
        borderColor={color.status}
        safeAreaBottom={true}
      >
        {menuObject[menuIndex]}
      </Box>
    </>
  );
}