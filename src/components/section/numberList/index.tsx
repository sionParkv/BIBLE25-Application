import { Flex, Pressable, ScrollView, Text, View } from 'native-base';
import { useDispatch } from 'react-redux';
import { useBaseStyle, useNativeNavigation } from '../../../hooks';
import { bibleTextSlice } from '../../../provider/redux/slice';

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
    defaultStorage.set('bible_book', bookNumber);
    defaultStorage.set('bible_jang', index);
    setActive(0);
    dispatch(bibleTextSlice.actions.reset());
    navigation.navigate('BibleScreen', {});
  };

  return (
    <ScrollView>
      <View style={{ display: 'flex', justifyContent: 'center' }}>
        <Flex
          flexDirection={'row'}
          flexWrap={'wrap'}
          gap={3}
          margin={4}
          marginTop={4}
          marginBottom={100}
        >
          {Array.from({ length: count }).map((_, index) => {
            return (
              <Pressable
                key={index}
                borderRadius={'full'}
                bg={color.white}
                _pressed={{
                  bg: color.bible
                }}
                onPress={() => onPressJang(index + 1)}
              >
                <Text
                  minW={9}
                  minH={7}
                  style={{
                    textAlign: 'center',
                    fontSize: 18
                  }}
                  lineHeight={20}
                >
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
