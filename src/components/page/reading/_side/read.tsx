import { Center, Text } from 'native-base';

import { memo, useMemo, useState } from 'react';
import { isEmpty } from 'lodash';
import { useBaseStyle, useNativeNavigation } from '../../../../hooks';
import { BibleStep } from '../../../../utils/define';

import {
  View,
  ScrollView,
  NativeSyntheticEvent,
  NativeScrollEvent,
  LayoutChangeEvent,
  Pressable
} from 'react-native';
import { defaultStorage } from '../../../../utils/mmkv';

interface Props {
  testament: '구약' | '신약';
  readState: any;
  menuIndex: number;
}
function ReadingSidePage({ testament, readState, menuIndex }: Props) {
  const { color } = useBaseStyle();

  const { navigation } = useNativeNavigation();

  const [scrollViewHeight, setScrollViewHeight] = useState(0);

  const [renderIndex, setRenderIndex] = useState([0, 1, 2]);

  useMemo(() => testament && setRenderIndex([0, 1, 2]), [testament]);

  const onReadStyle = (book: number, jang: number) => {
    const checked =
      !isEmpty(readState) &&
      readState.find((data: any) => data.book === book && data.jang === jang);

    if (checked) {
      return {
        backgroundColor: color.bible,
        color: 'black'
      };
    } else {
      return {
        backgroundColor: color.white,
        color: 'black'
      };
    }
  };

  const onNavigate = (book: number, jang: number) => {
    defaultStorage.set('bible_book', book);
    defaultStorage.set('bible_jang', jang);
    // dispatch(indexSlice.actions.change({ BOOK: book, JANG: jang }));

    navigation.navigate(
      'BibleScreen',
      menuIndex === 1 ? { sound: true } : { show: true }
    );
  };

  const RenderItems = ({
    book,
    title,
    length
  }: {
    book: number;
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
          key={title}
        >
          {title}
        </Text>
        <View
          style={{
            flexDirection: 'row',
            flexWrap: 'wrap',
            width: '100%'
          }}
        >
          {Array.from({ length }).map((_, index) => (
            <Pressable
              key={index * 11}
              style={{
                width: 30,
                height: 30,
                ...onReadStyle(book, index + 1),
                padding: 5,
                margin: 2,
                borderRadius: 30
              }}
              onPress={() => onNavigate(book, index + 1)}
            >
              <Text textAlign={'center'}>{index + 1}</Text>
            </Pressable>
          ))}
        </View>
      </>
    );
  };

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const { y } = event.nativeEvent.contentOffset;
    renderIndex.length <= 65 &&
      setRenderIndex((pre) => {
        const plus = Array.from({ length: 3 }).map(
          (_, index) => pre[pre.length - 1] + (index + 1)
        );
        return [...pre, ...plus];
      });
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
        {renderIndex.map((index) => (
          <RenderItems
            key={BibleStep[index].name}
            book={BibleStep[index].index}
            length={BibleStep[index].count}
            title={BibleStep[index].name}
          />
        ))}
      </Center>
    </ScrollView>
  );
}

export default memo(ReadingSidePage);
