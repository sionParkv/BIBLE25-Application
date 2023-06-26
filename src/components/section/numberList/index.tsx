import { memo, useState } from 'react';
import { useBaseStyle } from '../../../hooks';
import { Button, HStack, Text, VStack } from 'native-base';

interface Props {
  name: string;
  count: number;
  onPress?: (index: number) => void;
}
function NumberList({ name, count, onPress }: Props) {
  const { color } = useBaseStyle();

  const [checked, setChecked] = useState<number>(0);

  const [arr, setArr] = useState<any[]>([]);

  const defaultArr = Array.from({ length: count })
    .fill({ length: count })
    .map((_, index) => index + 1);

  const divide =
    Math.floor(defaultArr.length / 10) + (Math.floor(defaultArr.length % 10) > 0 ? 1 : 0);

  const newArray = [];

  for (let i = 0; i < divide; i++) {
    newArray.push(defaultArr.splice(0, 10));
  }
  let aasdass: any;
  aasdass = { [name]: newArray };
  console.log(aasdass);
  return (
    <VStack h={'100%'} marginTop={4} height={'auto'}>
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
              onPress={onPress ? () => onPress(data) : () => {}}
            >
              <Text>{data}</Text>
            </Button>
          ))}
        </HStack>
      ))}
    </VStack>
  );
}

export default memo(NumberList);
