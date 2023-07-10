import { useState } from 'react';
import SectionHeaderLayout from '../../layout/header/sectionHeader';
import { Box } from 'native-base';
import { useBaseStyle } from '../../../hooks';
import { BibleStep } from '../../../utils/define';
import BibleFlatList from '../../section/flatList';
import NumberList from '../../section/numberList';
import BackHeaderLayout from '../../layout/header/backHeader';

export default function ChapterScreen() {
  const [menuIndex, setMenuIndex] = useState<number>(0);
  const [selectBook, setSelectBook] = useState<number>(0);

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

  // ! 뒤로 가기 즉 캔슬 할 때 index 0 으로 수정 필요

  return (
    <>
      <BackHeaderLayout title="목차 선택" />

      {/* <SectionHeaderLayout
        {...{
          name: '목차 선택',
          type: 'back',
          darkmode: false,
          list: ['성경', '장'],
          index: menuIndex,
          onPress: (index) => {
            setMenuIndex(index);
          }
        }}
      /> */}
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
