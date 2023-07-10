import { memo, useState } from 'react';
import { useBaseStyle, useNativeNavigation } from '../../../hooks';
import { Flex, Text, View, Pressable, ScrollView } from 'native-base';
import { useDispatch } from 'react-redux';
import { bibleTextSlice } from '../../../provider/redux/slice';
import { convertAbsoluteToRem } from 'native-base/lib/typescript/theme/v33x-theme/tools';
import { defaultStorage } from '../../../utils/mmkv';

interface Props {
  count: number;
  bookNumber: number;
  setActive: React.Dispatch<React.SetStateAction<number>>;
}
function NumberList({ count, bookNumber, setActive }: Props) {
  const { color } = useBaseStyle();
  const dispatch = useDispatch();

  const { navigation, route } = useNativeNavigation();

  const onPressJang = (index: number) => {
    defaultStorage.set('bible_jang', index);
    // dispatch(indexSlice.actions.change({ BOOK: bookNumber, JANG: index }));
    navigation.navigate('BibleScreen', {});
    setActive(0);
    dispatch(bibleTextSlice.actions.reset());
  };

  console.log(count);

  return (
    <ScrollView>
      <View style={{ display: 'flex', justifyContent: 'center' }}>
        <Flex
          flexDirection={'row'}
          flexWrap={'wrap'}
          margin={4}
          // h={'100%'}
          marginTop={4}
          marginBottom={100}
          justifyContent={'flex-start'}

          // height={'auto'}
        >
          {Array.from({ length: count }).map((_, index) => {
            return (
              <Pressable
                key={index}
                margin={1}
                w={9}
                h={7}
                borderRadius={'full'}
                bg={color.white}
                _pressed={{
                  bg: color.bible
                }}
                onPress={() => onPressJang(index + 1)}
              >
                <Text style={{ textAlign: 'center', padding: 1, margin: 1 }}>
                  {index + 1}
                </Text>
              </Pressable>
            );
          })}
        </Flex>
      </View>
    </ScrollView>
  );
}

export default NumberList;
