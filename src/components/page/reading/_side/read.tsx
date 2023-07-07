import { Center, Text } from 'native-base';

import { memo, useEffect, useState } from 'react';
import { isEmpty } from 'lodash';
import { useBaseStyle, useNativeNavigation } from '../../../../hooks';
import { BibleStep, OldBible, bibleCount } from '../../../../utils/define';
import { bibleSetting, defineSQL, fetchSql } from '../../../../utils';
import { useDispatch } from 'react-redux';
import { indexSlice } from '../../../../provider/redux/slice';
import {
  View,
  ScrollView,
  NativeSyntheticEvent,
  NativeScrollEvent,
  LayoutChangeEvent
} from 'react-native';
import { ReturnEl } from '../element/number';
import { ReturnE2 } from '../element/wrapper';
import { AccessibilityInfo } from 'react-native';

interface Props {
  testament: '구약' | '신약';
}
function ReadingSidePage({ testament }: Props) {
  const { color } = useBaseStyle();

  const [readState, setReadState] = useState<any[]>([]);

  const { navigation } = useNativeNavigation();

  const [scrollViewHeight, setScrollViewHeight] = useState(0);

  const [renderIndex, setRenderIndex] = useState([0, 1, 2]);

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
    navigation.navigate('BibleScreen', { show: true });
  };

  const RenderItems = ({
    title,
    length
  }: {
    title: string;
    length: number;
  }) => {
    return (
      <>
        <Text
          fontSize={'18px'}
          fontWeight={'bold'}
          marginTop={5}
          marginBottom={5}
        >
          {title}
        </Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          {Array.from({ length }).map((_, index) => (
            <Text key={index * 11} padding={3}>
              {index + 1}
            </Text>
          ))}
        </View>
      </>
    );
  };
  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const { y } = event.nativeEvent.contentOffset;
    if (y > scrollViewHeight) {
      renderIndex.length <= 38 &&
        setRenderIndex((pre) => {
          const plus = Array.from({ length: 3 }).map(
            (_, index) => pre[pre.length - 1] + (index + 1)
          );
          return [...pre, ...plus];
        });
      /*  setRenderIndex((pre) => [...pre, 4, 5, 6]); */
    }
  };

  const handleLayout = (event: LayoutChangeEvent) => {
    setScrollViewHeight(event.nativeEvent.layout.y);
  };

  return (
    <ScrollView onScroll={handleScroll} onLayout={handleLayout}>
      <Center
        bg={'#fff'}
        borderBottomColor={color.status}
        borderBottomWidth={2}
        paddingBottom={3}
      >
        {renderIndex.map((data) => (
          <RenderItems
            length={OldBible[data].count}
            title={OldBible[data].name}
          />
        ))}
        {/*    <RenderItems length={36} title={'민수기'} />
        <RenderItems length={34} title={'신명기'} />
        <RenderItems length={24} title={'여호수아'} />
        <RenderItems length={21} title={'사사기'} />
        <RenderItems length={4} title={'룻기'} />
        <RenderItems length={31} title={'사무엘상'} />
        <RenderItems length={24} title={'사무엘하'} />
        <RenderItems length={22} title={'열왕기상'} />
        <RenderItems length={25} title={'열왕기하'} />
        <RenderItems length={29} title={'역대기상'} />
        <RenderItems length={36} title={'역대기하'} />
        <RenderItems length={10} title={'에스라'} />
        <RenderItems length={13} title={'느헤미야'} />
        <RenderItems length={10} title={'에스더'} />
        <RenderItems length={42} title={'욥기'} />
        <RenderItems length={150} title={'시편'} />
        <RenderItems length={31} title={'잠언'} />
        <RenderItems length={12} title={'전도서'} />
        <RenderItems length={8} title={'아가'} />
        <RenderItems length={66} title={'이사야'} />
        <RenderItems length={52} title={'예레미야'} />
        <RenderItems length={5} title={'예레미야 애가'} />
        <RenderItems length={48} title={'에스겔'} />
        <RenderItems length={12} title={'다니엘'} />
        <RenderItems length={14} title={'호세아'} />
        <RenderItems length={3} title={'요엘'} />
        <RenderItems length={9} title={'아모스'} />
        <RenderItems length={1} title={'오바댜'} />
        <RenderItems length={4} title={'요나'} />
        <RenderItems length={7} title={'미가'} />
        <RenderItems length={3} title={'나훔'} />
        <RenderItems length={3} title={'하박국'} />
        <RenderItems length={3} title={'스바냐'} />
        <RenderItems length={2} title={'학개'} />
        <RenderItems length={14} title={'스가랴'} />
        <RenderItems length={4} title={'말라기'} /> */}

        {/*   {OldBible.map((i, d) => {
        return <LaLaLa title={i.name} key={d} count={i.count} index={d} />;
      })} */}
      </Center>
    </ScrollView>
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

      <View style={{ flexDirection: 'row' }}>
        {Array.from({ length: count }).map((_, index) => (
          <Text key={index * 11} padding={3}>
            {index}
          </Text>
        ))}

        {/* <ReturnEl count={count} index={index} />
        {false && <ReturnE2 count={count} index={index} />} */}
      </View>
    </Center>
  );
};

export default memo(ReadingSidePage);
