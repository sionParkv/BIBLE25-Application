import { useState } from 'react';
import SectionHeaderLayout from '../../layout/header/sectionHeader';
import ChapterSubPage from './_side/chapter';
import VerseSubPage from './_side/verse';
import { Box } from 'native-base';
import { useBaseStyle, useNativeNavigation } from '../../../hooks';
import { useDispatch } from 'react-redux';
import { indexSlice } from '../../../provider/redux/slice';

export default function ChapterScreen() {
  const [menuIndex, setMenuIndex] = useState<number>(0);
  const [selectBook, setSelectBook] = useState<number>(0);

  const { color } = useBaseStyle();

  const { navigation } = useNativeNavigation();

  const dispatch = useDispatch();

  const onPressBook = (index: number) => {
    setSelectBook(index);
    setMenuIndex(1);
  };

  const onPressJang = (index: number) => {
    dispatch(indexSlice.actions.change({ BOOK: selectBook, JANG: index }));
    navigation.navigate('BibleScreen', {});
    setMenuIndex(0);
  };

  const menuObject: { [key: string]: JSX.Element } = {
    ['성경']: <ChapterSubPage onPress={onPressBook} />,
    ['장']: <VerseSubPage onPress={onPressJang} />,
  };

  return (
    <>
      <SectionHeaderLayout
        {...{
          name: '목차 선택',
          type: 'back',
          darkmode: false,
          advertise: false,
          list: Object.keys(menuObject),
          index: menuIndex,
          onPress: () => {},
        }}
      />
      <Box
        h={'100%'}
        bg={color.white}
        borderTopWidth="1"
        borderColor={color.status}
        safeAreaBottom={true}
      >
        {Object.values(menuObject)[menuIndex]}
      </Box>
    </>
  );
}
