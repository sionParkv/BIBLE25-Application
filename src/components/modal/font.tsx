import { Box, Button, Modal, Pressable, Text } from 'native-base';
import { color, FONT_LIST } from '../../utils';
import EntypoIcon from 'react-native-vector-icons/Entypo';
import { useDispatch, useSelector } from 'react-redux';
import { useEffect, useState } from 'react';
import { fontSlice } from '../../provider/redux/slice';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export default function FontSelectModal({ isOpen, onClose }: Props) {
  const bibleTextState = useSelector(
    (state: combineType) => state.biblefont
  ) as fontStateType;

  const [index, setIndex] = useState<number>();
  const dispatch = useDispatch();

  useEffect(() => {
    const index = FONT_LIST.findIndex(
      ({ name }) => name === bibleTextState.name
    );
    setIndex(index);
  }, [bibleTextState]);

  const onPressText = (index: number) => {
    setIndex(index);
  };

  const onSave = () => {
    if (index) {
      dispatch(
        fontSlice.actions.changeFont({
          name: FONT_LIST[index].name,
          fontName: FONT_LIST[index].origin
        })
      );
      onClose();
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <Modal.Content>
        <Modal.CloseButton />
        <Modal.Header borderBottomWidth={1}>글꼴선택</Modal.Header>

        <Modal.Body>
          {FONT_LIST.map(({ name }, f_index) => (
            <Box flexDir={'row'} marginBottom={3} key={name}>
              <EntypoIcon
                name={'check'}
                style={{
                  padding: 3,
                  marginRight: 10,
                  color: index === f_index ? color.bible : color.white
                }}
              />
              <Pressable key={name} onPress={() => onPressText(f_index)}>
                <Text color={index === f_index ? color.black : color.gray8}>
                  {name}
                </Text>
              </Pressable>
            </Box>
          ))}
        </Modal.Body>

        <Modal.Footer borderTopWidth={1}>
          <Button.Group space={2} flex={1} justifyContent={'flex-start'}>
            <Button variant={'biblebtn'} color={color.white} onPress={onSave}>
              <Text color={color.white}>선택</Text>
            </Button>

            <Button variant={'grayRoundBtn'} onPress={onClose}>
              <Text color={'#878787'}>취소</Text>
            </Button>
          </Button.Group>
        </Modal.Footer>
      </Modal.Content>
    </Modal>
  );
}
