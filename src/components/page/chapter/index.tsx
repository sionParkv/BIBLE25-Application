import { useEffect, useState } from 'react';
import SectionHeaderLayout from '../../layout/header/sectionHeader';
import ChapterSubPage from './_side/chapter';
import VerseSubPage from './_side/verse';
import { Box } from 'native-base';
import { useBaseStyle, useNativeNavigation, useSqlite, useSwrMutate } from '../../../hooks';
import { useDispatch, useSelector } from 'react-redux';
import { indexSlice } from '../../../provider/redux/slice';
import { bookmark } from '../../../utils';
import { api } from '../../../api/define';
import { BibleStep } from '../../../utils/define';

export default function ChapterScreen() {
  const [menuIndex, setMenuIndex] = useState<number>(0);
  const [selectBook, setSelectBook] = useState<number>(0);

  const { color } = useBaseStyle();

  const { navigation, route } = useNativeNavigation();

  const { BOOK } = useSelector((state: combineType) => state.index) as indexStateType;

  const [condition, setCondition] = useState<{ [key: string]: number | string }>({ book: 1 });

  const { data } = useSqlite({
    db: bookmark,
    sqlName: 'book_progress',
    columns: ['jang'],
    dmlType: 'SELECT',
    conditionType: { WHERE: condition },
  });

  console.log(BibleStep[condition.book as number].count);

  const dispatch = useDispatch();

  const onPressBook = (index: number) => {
    setSelectBook(index);
    setCondition({ book: index });

    setMenuIndex(1);
  };

  useEffect(() => {
    setMenuIndex(0);
  }, [route]);

  const onPressJang = (index: number) => {
    dispatch(indexSlice.actions.change({ BOOK: selectBook, JANG: index }));
    navigation.navigate('BibleScreen', {});
  };

  const menuObject: { [key: string]: JSX.Element } = {
    ['성경']: <ChapterSubPage onPress={onPressBook} />,
    ['장']: (
      <VerseSubPage
        count={BibleStep[condition.book as number].count}
        data={data?.map((data: any) => data.jang) ?? []}
        onPress={onPressJang}
      />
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
