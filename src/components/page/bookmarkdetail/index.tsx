import {
  HStack,
  ScrollView,
  VStack,
  Text,
  Button,
  Menu,
  Box
} from 'native-base';
import FooterLayout from '../../layout/footer/footer';
import { useBaseStyle, useNativeNavigation } from '../../../hooks';
import { useEffect, useState } from 'react';
import { BibleNewDB, bibleSetting, defineSQL, fetchSql } from '../../../utils';
import { BibleStep } from '../../../utils/define';
import { isEmpty } from 'lodash';
import { useIsFocused } from '@react-navigation/native';
import { useDispatch } from 'react-redux';

import BibleBackHeaderLayout from '../../layout/header/bibleBackHeader';
import { gBibleBook } from '../../../constant/global';
import { defaultStorage } from '../../../utils/mmkv';

export default function BookMarkDetailScreen() {
  const { color } = useBaseStyle();
  const { navigation, route } = useNativeNavigation();
  const dispatch = useDispatch();
  const [data, setData] = useState<any>(null);
  const [trigger] = useState<boolean>(false);
  const isFocused = useIsFocused();

  const { book, jang, jul } = route.params as any;

  const onMainNavigate = (book: number, jang: number) => {
    console.log(Number(book), Number(jang));

    /*    defaultStorage.set('bible_book', Number(book));
    defaultStorage.set('bible_jang', Number(jang)); */
    // dispatch(indexSlice.actions.change({ BOOK: book, JANG: jang }));
    navigation.navigate('BibleScreen', {});
  };

  useEffect(() => {
    try {
      const dataSelectSql = `SELECT content, jul FROM bible_${book} WHERE type = '${gBibleBook}' and jang=${jang} and jul in (${jul})`;
      fetchSql(BibleNewDB, dataSelectSql, []).then((res: any) => {
        setData(res);
      });
    } catch (err) {
      console.log(err);
    }
    isFocused && setData(null);
  }, [isFocused, route]);

  return (
    <>
      <BibleBackHeaderLayout title="북마크" />

      {!isEmpty(data) ? (
        <>
          <ScrollView bg={color.white}>
            {data?.map(({ content, jul }: { content: string; jul: number }) => (
              <VStack marginBottom={2} key={content}>
                <HStack alignSelf={'center'} w={'94%'}>
                  <Text
                    style={{ color: color.bible }}
                    fontSize={'16px'}
                    fontWeight={900}
                    marginTop={1}
                  >
                    {jul}
                  </Text>
                  <Text fontSize={'16px'} margin={1}>
                    {content}
                  </Text>
                </HStack>
              </VStack>
            ))}
          </ScrollView>
          <Button
            w={'100%'}
            borderRadius={0}
            bg={color.bible}
            onPress={() => onMainNavigate(book, jang)}
          >
            본문보기
          </Button>
        </>
      ) : (
        <ScrollView />
      )}
      <FooterLayout />
    </>
  );
}
