import { memo, useState } from 'react';
import { useBaseStyle } from '../../../hooks';
import { Button, Center, Flex, HStack, ScrollView, Text, VStack } from 'native-base';

interface Props {
  name: string;
  count: number;
  onPress?: (index: number) => void;
}
function NumberList({ name, count, onPress }: Props) {
  const { color } = useBaseStyle();

  const [checked, setChecked] = useState<number>(0);

  /*  const defaultArr = Array.from({ length: count }).map((_, index) => index + 1); */

  // {Array.from({ length: count }).map((_, index) => {

  //   return (
  //   <Button
  //     key={index}
  //     margin={1}
  //     size={17}
  //     width={7}
  //     h={7}
  //     borderRadius={'full'}
  //     bg={checked === index + 1 ? color.bible : color.white}
  //     _pressed={{}}
  //     onPress={onPress ? () => onPress(index + 1) : () => {}}
  //   >
  //     <Text>{index + 1}</Text>
  //   </Button>
  //   )
  // })}

  /* 1 */
  return (
    <ScrollView>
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
              bg={checked === index + 1 ? color.bible : color.white}
              _pressed={{}}
              onPress={onPress ? () => onPress(index + 1) : () => {}}
            >
              <Text>{index + 1}</Text>
            </Button>
          );
        })}
      </Flex>
    </ScrollView>
  );
}

export default memo(NumberList);
