import { Box, Button, HStack, IconButton, Text } from 'native-base';
import { useEffect, useRef, useState } from 'react';
import AntDesignIcon from 'react-native-vector-icons/AntDesign';
import { useBaseStyle, useSqlite } from '../../../hooks';
import { useDispatch, useSelector } from 'react-redux';
import { bibleTextSlice, indexSlice } from '../../../provider/redux/slice';
import { bookmark, godtubeBibleDB } from '../../../utils';
import { BibleStep } from '../../../utils/define';

interface Props {
  onOffset: () => void;
  onTrigger: () => void;
}

export default function PageBar({ onOffset, onTrigger }: Props) {
  const { color } = useBaseStyle();

  const [read, setRead] = useState<boolean>(false);

  const { BOOK, JANG } = useSelector((state: combineType) => state.index) as indexStateType;

  const dispatch = useDispatch();

  const onPress = () => {
    setRead((pre) => !pre);
  };

  const onPressforward = async (number: number) => {
    if (Number(BOOK) === 1 && number === 0) {
      return;
    } else if (number === 0) {
      dispatch(
        indexSlice.actions.change({
          BOOK: Number(BOOK) - 1,
          JANG: BibleStep[Number(BOOK) - 2].count,
        })
      );
      dispatch(bibleTextSlice.actions.reset());
      onOffset();
      onTrigger();
    } else {
      dispatch(indexSlice.actions.change({ BOOK: BOOK, JANG: number }));
      dispatch(bibleTextSlice.actions.reset());
      onOffset();
      onTrigger();
    }
  };
  const onPressNext = (number: number) => {
    if (number < BibleStep[Number(BOOK) - 1].count) {
      dispatch(indexSlice.actions.change({ BOOK: BOOK, JANG: number }));
      dispatch(bibleTextSlice.actions.reset());
      onOffset();
      onTrigger();
    } else if (number >= BibleStep[Number(BOOK) - 1].count) {
      dispatch(indexSlice.actions.change({ BOOK: BOOK + 1, JANG: 1 }));
      dispatch(bibleTextSlice.actions.reset());
      onOffset();
      onTrigger();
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
        onPress={() => onPressforward(Number(JANG) - 1)}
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
        onPress={() => onPressNext(Number(JANG) + 1)}
        icon={<AntDesignIcon name="caretright" size={20} color={color.black} />}
      />
    </HStack>
  );
}
