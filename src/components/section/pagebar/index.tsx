import { Box, Button, HStack, IconButton, Text } from 'native-base';
import { useRef, useState } from 'react';
import AntDesignIcon from 'react-native-vector-icons/AntDesign';
import { useBaseStyle, useSqlite } from '../../../hooks';
import { useDispatch, useSelector } from 'react-redux';
import { indexSlice } from '../../../provider/redux/slice';
import { bookmark } from '../../../utils';

interface Props {
  onOffset: () => void;
}

export default function PageBar({ onOffset }: Props) {
  const { color } = useBaseStyle();

  const [read, setRead] = useState<boolean>(false);

  const states = useSelector((state: combineType) => state.index) as indexStateType;

  const { data: sqlData } = useSqlite({
    db: bookmark,
    sqlName: 'book_progress',
    columns: ['jang'],
    dmlType: 'SELECT',
    conditionType: { WHERE: { book: states.BOOK } },
  });

  const dispatch = useDispatch();

  const onPress = () => {
    setRead((pre) => !pre);
  };

  const onPressforward = (number: number) => {
    const { BOOK } = states;

    if (Number(BOOK) === 1 && number === 0) {
      return;
    } else if (Number(BOOK) !== 1 && number === 0) {
      dispatch(indexSlice.actions.change({ BOOK: Number(BOOK) - 1, JANG: 1 }));
      onOffset();
    } else {
      dispatch(indexSlice.actions.change({ BOOK: BOOK, JANG: number }));
      onOffset();
    }
  };
  const onPressNext = (number: number) => {
    const { BOOK } = states;
    if (number !== sqlData.length) {
      dispatch(indexSlice.actions.change({ BOOK: BOOK, JANG: number }));
      onOffset();
    } else if (number === sqlData.length) {
      dispatch(indexSlice.actions.change({ BOOK: BOOK + 1, JANG: 1 }));
      onOffset();
    } else {
    }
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
        onPress={() => onPressforward(Number(states.JANG) - 1)}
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
        onPress={() => onPressNext(Number(states.JANG) + 1)}
        icon={<AntDesignIcon name="caretright" size={20} color={color.black} />}
      />
    </HStack>
  );
}
