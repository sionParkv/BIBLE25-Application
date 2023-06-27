import { Button, Center, HStack, ScrollView, Text } from 'native-base';

import { memo, useEffect, useState } from 'react';
import { isEmpty } from 'lodash';
import { useBaseStyle, useNativeNavigation } from '../../../../hooks';
import { BibleStep, countBible } from '../../../../utils/define';
import { bibleSetting, defineSQL, fetchSql } from '../../../../utils';
import { useDispatch } from 'react-redux';
import { indexSlice } from '../../../../provider/redux/slice';
import NumberList from '../../../section/numberList';

interface Props {
  testament: '전체' | '구약' | '신약';
}
function ReadingSidePage({ testament }: Props) {
  const { color } = useBaseStyle();
  const [readState, setReadState] = useState<any[]>([]);

  const { navigation } = useNativeNavigation();

  const dispatch = useDispatch();

  const biblelist = BibleStep.map((pre, index) => ({ index: index + 1, ...pre }));

  const filterList =
    testament === '전체'
      ? biblelist
      : testament === '구약'
      ? biblelist.slice(0, 39)
      : biblelist.slice(39, BibleStep.length);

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

  return (
    <>
      {filterList.map(({ name, count, index }) => (
        <Center
          key={name}
          bg={color.white}
          borderBottomColor={color.status}
          borderBottomWidth={'1'}
          paddingBottom={3}
        >
          <Text fontSize={'18px'} fontWeight={'bold'} marginTop={5} marginBottom={5}>
            {name}
          </Text>
          <NumberList name={name} count={count} />
          {/*   {countBible[name].map((arr: any[], rootIdx: number) => (
            <HStack alignSelf={'flex-start'} key={rootIdx}>
              {arr.map((data: any) => (
                <Button
                  key={data}
                  padding={0}
                  margin={'5px'}
                  borderRadius={'full'}
                  onPress={() => onNavigate(index, data)}
                  {...onReadStyle(index, data)}
                >
                  <Text
                    textAlign={'center'}
                    width={7}
                    h={7}
                    borderRadius={'full'}
                    fontWeight={'600'}
                  >
                    {data}
                  </Text>
                </Button>
              ))}
            </HStack>
          ))} */}
        </Center>
      ))}
    </>
  );
}

export default memo(ReadingSidePage);
