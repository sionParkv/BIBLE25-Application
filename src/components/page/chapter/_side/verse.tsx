import { Button, HStack, Text, VStack } from 'native-base';
import { useBaseStyle } from '../../../../hooks';
import { useState } from 'react';
import { fill } from 'lodash';
interface Props {
  data: number[];
  count: number;
  onPress: (index: number) => void;
}
export default function VerseSubPage({ data, count, onPress }: Props) {
  const { color } = useBaseStyle();

  const [checked, setChecked] = useState<number>(0);

  /*   const defaultArr = Array.from().fill({ length: count });

  console.log(defaultArr); */

  const divide = Math.floor(data.length / 10) + (Math.floor(data.length % 10) > 0 ? 1 : 0);
  const newArray = [];

  for (let i = 0; i < divide; i++) {
    newArray.push(data.splice(0, 10));
  }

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
