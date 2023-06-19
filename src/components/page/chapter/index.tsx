import { useEffect, useState } from 'react';
import SectionHeaderLayout from '../../layout/header/sectionHeader';
import ChapterSubPage from './_side/chapter';
import VerseSubPage from './_side/verse';
import { Box } from 'native-base';
import { useBaseStyle, useNativeNavigation } from '../../../hooks';
import { useDispatch, useSelector } from 'react-redux';
import { bibleTextSlice, indexSlice } from '../../../provider/redux/slice';
import { BibleStep } from '../../../utils/define';

export default function ChapterScreen() {
  const [menuIndex, setMenuIndex] = useState<number>(0);
  const [selectBook, setSelectBook] = useState<number>(0);

  const { color } = useBaseStyle();

  const { navigation, route } = useNativeNavigation();

  const { BOOK } = useSelector((state: combineType) => state.index) as indexStateType;

  const dispatch = useDispatch();

  const onPressBook = (index: number) => {
    setSelectBook(index);
    setMenuIndex(1);
  };

  useEffect(() => {
    setMenuIndex(0);
  }, [route]);

  const onPressJang = (index: number) => {
    dispatch(indexSlice.actions.change({ BOOK: selectBook, JANG: index }));
    navigation.navigate('BibleScreen', { count: 1 });
    dispatch(bibleTextSlice.actions.reset());
  };

  const menuObject: { [key: string]: JSX.Element } = {
    ['성경']: <ChapterSubPage onPress={onPressBook} />,
    ['장']: (
      <VerseSubPage count={BibleStep[Math.abs(selectBook - 1)].count} onPress={onPressJang} />
    ),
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
