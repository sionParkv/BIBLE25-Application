import { Center, Flex, Text, View } from 'native-base';

import { memo, useEffect, useState } from 'react';
import { isEmpty } from 'lodash';
import { useBaseStyle, useNativeNavigation } from '../../../../hooks';
import { BibleStep, bibleCount } from '../../../../utils/define';
import { bibleSetting, defineSQL, fetchSql } from '../../../../utils';
import { useDispatch } from 'react-redux';
import { indexSlice } from '../../../../provider/redux/slice';
import { ChangNumber } from '../element/number';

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

    return () => { };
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

  return (
    <>
      <LaLaLa title={'창세기'} count={50} />
      <LaLaLa title={'창세기'} count={40} />

    </>
  );
}

export default memo(ReadingSidePage);

const LaLaLa = ({ title, count }: any) => {
  const { color } = useBaseStyle();

  return (

    <Center
      bg={'#fff'}
      borderBottomColor={color.status}
      borderBottomWidth={1}
      paddingBottom={3}
    >
      <Text fontSize={'18px'} fontWeight={'bold'} marginTop={5} marginBottom={5}>
        {title}
      </Text>
      <View>
        <Flex
          flexDirection={'row'}
          flexWrap={'wrap'}
          margin={4}
          h={'100%'}
          marginTop={4}
          height={'auto'}
        >
          <ChangNumber />
        </Flex>
      </View>
    </Center>

  )
}
