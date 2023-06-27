import { Button, Center, FlatList, Flex, HStack, ScrollView, Text } from 'native-base';

import { memo, useEffect, useState } from 'react';
import { isEmpty } from 'lodash';
import { useBaseStyle, useNativeNavigation } from '../../../../hooks';
import { BibleStep, bibleCount } from '../../../../utils/define';
import { bibleSetting, defineSQL, fetchSql } from '../../../../utils';
import { useDispatch } from 'react-redux';
import { indexSlice } from '../../../../provider/redux/slice';
import NumberList from '../../../section/numberList';

interface Props {
  testament: '구약' | '신약';
}
function ReadingSidePage({ testament }: Props) {
  const { color } = useBaseStyle();
  const [readState, setReadState] = useState<any[]>([]);

  const { navigation } = useNativeNavigation();

  const dispatch = useDispatch();

  const biblelist =
    testament === '구약' ? BibleStep.slice(0, 39) : BibleStep.slice(39, BibleStep.length);

  useEffect(() => {
    const settingSelectSql = `${defineSQL(['*'], 'SELECT', 'reading_table', {})}`;

    fetchSql(bibleSetting, settingSelectSql, []).then((res: any) => {
      setReadState(res);
    });

    return () => {};
  }, []);

  const onReadStyle = (book: number, jang: number) => {
    const checked =
      !isEmpty(readState) && readState.find((data) => data.book === book && data.jang === jang);

    if (checked) {
      return {
        bg: color.bible,
        color: color.white,
      };
    } else {
      return {
        bg: color.white,
        color: color.black,
      };
    }
  };

  const onNavigate = (book: number, jang: number) => {
    dispatch(indexSlice.actions.change({ BOOK: book, JANG: jang }));
    navigation.navigate('BibleScreen', {});
  };

  const renderButton = (data: number) => (
    <Button
      key={data}
      margin={1}
      size={17}
      width={7}
      h={7}
      borderRadius={'full'}
      bg={color.white}
      _pressed={{}}
    >
      <Text>{data}</Text>
    </Button>
  );

  return (
    <FlatList
      data={biblelist}
      keyExtractor={(item) => item.name}
      renderItem={({ item }) => (
        <Center
          bg={color.white}
          borderBottomColor={color.status}
          borderBottomWidth={1}
          paddingBottom={3}
        >
          <Text fontSize={'18px'} fontWeight={'bold'} marginTop={5} marginBottom={5}>
            {item.name}
          </Text>
          <NumberList count={item.count} />
        </Center>
      )}
    />
  );
}

export default memo(ReadingSidePage);
