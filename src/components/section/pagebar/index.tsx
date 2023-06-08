import { Box, Button, HStack, IconButton, Text } from 'native-base';
import { useRef, useState } from 'react';
import AntDesignIcon from 'react-native-vector-icons/AntDesign';
import { useBaseStyle } from '../../../hooks';
import { useDispatch, useSelector } from 'react-redux';
import { indexSlice } from '../../../provider/redux/slice';

interface Props {
  onOffset: () => void;
}

export default function PageBar({ onOffset }: Props) {
  const { color } = useBaseStyle();

  const [read, setRead] = useState<boolean>(false);

  const states = useSelector((state: combineType) => state.index) as indexStateType;

  const dispatch = useDispatch();

  const onPress = () => {
    setRead((pre) => !pre);
  };

  const onPressforward = (number: number) => {
    dispatch(
      indexSlice.actions.change({
        BOOK: 1,
        JANG: 1,
      })
    );
    onOffset();
  };

  const onPressNext = (number: number) => {
    dispatch(
      indexSlice.actions.change({
        BOOK: 1,
        JANG: 2,
      })
    );
    onOffset();
  };

  return (
    <HStack
      w={'100%'}
      h={20}
      flexDirection={'row'}
      justifyContent={'space-between'}
      bg={color.white}
    >
      <IconButton
        onPress={() => onPressforward(1)}
        icon={<AntDesignIcon name="caretleft" size={20} color={color.black} />}
      />
      <Button
        alignSelf={'center'}
        borderRadius="full"
        bg={color.gray4}
        fontSize={12}
        width={'70px'}
        height={'30px'}
        onPress={onPress}
        padding={0}
      >
        <Text fontSize={'10px'}>{read ? '안읽음' : '읽음'}</Text>
      </Button>
      <IconButton
        onPress={() => onPressNext(1)}
        icon={<AntDesignIcon name="caretright" size={20} color={color.black} />}
      />
    </HStack>
  );
}
