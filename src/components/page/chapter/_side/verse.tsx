import { Button, HStack, Text, VStack } from 'native-base';
import { useBaseStyle } from '../../../../hooks';
import { memo, useState } from 'react';
interface Props {
  count: number;
  onPress: (index: number) => void;
}
function VerseSubPage({ count, onPress }: Props) {
  const { color } = useBaseStyle();

  const [checked, setChecked] = useState<number>(0);

  const defaultArr = Array.from({ length: count })
    .fill({ length: count })
    .map((_, index) => index + 1);

  const divide =
    Math.floor(defaultArr.length / 10) + (Math.floor(defaultArr.length % 10) > 0 ? 1 : 0);
  const newArray = [];

  for (let i = 0; i < divide; i++) {
    newArray.push(defaultArr.splice(0, 10));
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
export default memo(VerseSubPage);
