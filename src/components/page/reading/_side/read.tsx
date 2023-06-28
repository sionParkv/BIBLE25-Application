import { Button, Center, FlatList, Flex, HStack, ScrollView, Text, View } from 'native-base';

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
    <>
      <LaLaLa title={'창세기'} count={50} />
      <LaLaLa title={'창세기'} count={40} />
      <LaLaLa title={'창세기'} count={30} />
      <LaLaLa title={'창세기'} count={20} />
      <LaLaLa title={'창세기'} count={10} />
      <LaLaLa title={'창세기'} count={5} />
      <LaLaLa title={'창세기'} count={30} />
      <LaLaLa title={'창세기'} count={40} />
      <LaLaLa title={'창세기'} count={10} />
      <LaLaLa title={'창세기'} count={20} />
      <LaLaLa title={'창세기'} count={50} />
      <LaLaLa title={'창세기'} count={70} />
      <LaLaLa title={'창세기'} count={150} />
      <LaLaLa title={'창세기'} count={30} />
      <LaLaLa title={'창세기'} count={80} />
      <LaLaLa title={'창세기'} count={10} />
      <LaLaLa title={'창세기'} count={3} />
    </>
  );
}

export default memo(ReadingSidePage);

const IlldocJangList = ({ count }: any) => {

  return (
    <View>
      <Flex
        flexDirection={'row'}
        flexWrap={'wrap'}
        margin={4}
        h={'100%'}
        marginTop={4}
        height={'auto'}
      >
        {Array.from({ length: count }, (_, index) => {
          return (
            <Button
              key={index}
              margin={1}
              size={17}
              width={7}
              h={7}
              borderRadius={'full'}
              bg={'#ffffff'}
            >
              <Text>{index + 1}</Text>
            </Button>
          )
        }
        )}
      </Flex>
    </View>
  )
}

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
      <IlldocJangList count={count} />
    </Center>

  )
}
