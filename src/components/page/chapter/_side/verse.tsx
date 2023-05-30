import { Avatar, Box, Button, FlatList, HStack, Heading, Spacer, Text, VStack } from 'native-base';
import { useBaseStyle } from '../../../../hooks';
import { useState } from 'react';

export default function VerseSubPage() {
  const { color } = useBaseStyle();

  const [checked, setChecked] = useState<number>(0);

  const numbers = Array.from({ length: 40 }).map((_, index) => index + 1);

  const divide = Math.floor(numbers.length / 10) + (Math.floor(numbers.length % 10) > 0 ? 1 : 0);
  const newArray = [];

  for (let i = 0; i < divide; i++) {
    newArray.push(numbers.splice(0, 10));
  }

  const onPress = (index: number) => {
    setChecked(index);
  };

  return (
    <VStack h={'100%'} marginTop={4}>
      {newArray.map((arr, index) => (
        <HStack alignSelf={'center'} key={index}>
          {arr.map((data) => (
            <Button
              key={data}
              margin={1}
              size={17}
              width={7}
              h={7}
              borderRadius={'full'}
              bg={checked === data ? color.bible : color.white}
              _pressed={{}}
              onPress={() => onPress(data)}
            >
              <Text>{data}</Text>
            </Button>
          ))}
        </HStack>
      ))}
    </VStack>
  );
}
