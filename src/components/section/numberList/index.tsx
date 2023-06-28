import { memo, useState } from 'react';
import { useBaseStyle, useNativeNavigation } from '../../../hooks';
import { Button, Center, Flex, HStack, ScrollView, Text, VStack, View } from 'native-base';
import { useDispatch } from 'react-redux';
import { bibleTextSlice, indexSlice } from '../../../provider/redux/slice';

interface Props {
  count: number;
  bookNumber: number;
  setActive: React.Dispatch<React.SetStateAction<number>>
}
function NumberList({ count, bookNumber, setActive }: Props) {
  const { color } = useBaseStyle();
  const dispatch = useDispatch()

  const { navigation, route } = useNativeNavigation();

  const onPressJang = (index: number) => {
    dispatch(indexSlice.actions.change({ BOOK: bookNumber, JANG: index }));
    navigation.navigate('BibleScreen', {});
    setActive(0)
    dispatch(bibleTextSlice.actions.reset());
  };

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
        {Array.from({ length: count }).map((_, index) => {
          return (
            <Button
              key={index}
              margin={1}
              size={17}
              width={7}
              h={7}
              borderRadius={'full'}
              bg={color.white}
              _pressed={{}}
              onPress={() => onPressJang(index + 1)}
            >
              <Text>{index + 1}</Text>
            </Button>
          );
        })}
      </Flex>
    </View>
  );
}

export default NumberList;
