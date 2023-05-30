import { Box, Button, HStack, IconButton, Text } from 'native-base';
import { useState } from 'react';
import AntDesignIcon from 'react-native-vector-icons/AntDesign';
import { useBaseStyle } from '../../../hooks';
export default function PageBar() {
  const { color } = useBaseStyle();

  const [read, setRead] = useState<boolean>(false);

  const onPress = () => {
    setRead((pre) => !pre);
  };

  return (
    <HStack
      w={'100%'}
      h={'10%'}
      flexDirection={'row'}
      justifyContent={'space-between'}
      bg={color.white}
    >
      <IconButton icon={<AntDesignIcon name="caretleft" size={20} color={color.black} />} />
      <Button
        marginTop={1}
        borderRadius="full"
        bg={color.gray4}
        fontSize={12}
        width={'100px'}
        height={'30px'}
        onPress={onPress}
        padding={0}
      >
        <Text fontSize={'10px'}>{read ? '안읽음' : '읽음'}</Text>
      </Button>
      <IconButton icon={<AntDesignIcon name="caretright" size={20} color={color.black} />} />
    </HStack>
  );
}
