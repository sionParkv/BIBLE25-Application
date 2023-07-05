import { Center, Text } from 'native-base';

import { memo, useEffect, useState } from 'react';
import { isEmpty } from 'lodash';
import { useBaseStyle, useNativeNavigation } from '../../../../hooks';
import { BibleStep, OldBible, bibleCount } from '../../../../utils/define';
import { bibleSetting, defineSQL, fetchSql } from '../../../../utils';
import { useDispatch } from 'react-redux';
import { indexSlice } from '../../../../provider/redux/slice';
import { View } from 'react-native';
import { ReturnEl } from '../element/number';
import { ReturnE2 } from '../element/wrapper';
import { defaultStorage } from '../../../../utils/mmkv';

interface Props {
  testament: '구약' | '신약';
}
function ReadingSidePage({ testament }: Props) {
  const { color } = useBaseStyle();
  const [readState, setReadState] = useState<any[]>([]);

  const { navigation } = useNativeNavigation();

  const dispatch = useDispatch();

  const biblelist =
    testament === '구약'
      ? BibleStep.slice(0, 39)
      : BibleStep.slice(39, BibleStep.length);

  useEffect(() => {
    const settingSelectSql = `${defineSQL(
      ['*'],
      'SELECT',
      'reading_table',
      {}
    )}`;

    fetchSql(bibleSetting, settingSelectSql, []).then((res: any) => {
      setReadState(res);
    });

    return () => {};
  }, []);

  console.log(readState);

  const onReadStyle = (book: number, jang: number) => {
    const checked =
      !isEmpty(readState) &&
      readState.find((data) => data.book === book && data.jang === jang);

    if (checked) {
      return {
        bg: color.bible,
        color: color.white
      };
    } else {
      return {
        bg: color.white,
        color: color.black
      };
    }
  };

  const onNavigate = (book: number, jang: number) => {
    dispatch(indexSlice.actions.change({ BOOK: book, JANG: jang }));
    navigation.navigate('BibleScreen', {});
  };

  defaultStorage.set('bibleRoot', false);
  console.log('ssss');

  return (
    <>
      {OldBible.map((i, d) => {
        return <LaLaLa title={i.name} key={d} count={i.count} index={d} />;
      })}
    </>
  );
}

const LaLaLa = ({ title, count, index }: any) => {
  const { color } = useBaseStyle();

  return (
    <Center
      bg={'#fff'}
      borderBottomColor={color.status}
      borderBottomWidth={2}
      paddingBottom={3}
    >
      <Text
        fontSize={'18px'}
        fontWeight={'bold'}
        marginTop={5}
        marginBottom={5}
      >
        {title}
      </Text>

      <View>
        <ReturnEl count={count} index={index} />
        {false && <ReturnE2 count={count} index={index} />}
      </View>
    </Center>
  );
};

export default memo(ReadingSidePage);
