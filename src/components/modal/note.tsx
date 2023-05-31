import { Button, FormControl, HStack, IconButton, Input, Modal, Text, TextArea } from 'native-base';
import EntypoIcon from 'react-native-vector-icons/Entypo';
import { useBaseStyle } from '../../hooks';
import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { menuSlice } from '../../provider/redux/slice';

interface Props {
  pageName: string;
  verseName: string;
}

export default function NoteModal({ pageName, verseName }: Props) {
  const { color } = useBaseStyle();
  const states = useSelector((state: combineType) => state.menu) as menuStateType;
  const dispatch = useDispatch();
  const { note } = states.option;

  const onClose = () => {
    dispatch(menuSlice.actions.change({ option: { ...states.option, ...{ note: !note } } }));
  };

  return (
    <Modal isOpen={note} onClose={onClose}>
      <Modal.Content maxWidth="300px">
        <Modal.CloseButton />
        <Modal.Header borderBottomColor={'#F5F5F5'}>
          <Text fontSize={'18px'} fontWeight={500}>
            {pageName}
          </Text>
          <Text>{verseName}</Text>
        </Modal.Header>

        <Modal.Body borderBottomColor={'#F5F5F5'} padding={0}>
          <TextArea
            autoCompleteType={'off'}
            placeholder="내용입력"
            borderWidth={0}
            w="100%"
            h="100%"
            minH={200}
          />
        </Modal.Body>

        <Modal.Footer borderTopColor={'#F5F5F5'} alignSelf={'baseline'}>
          <Button bg={color.bible} width={'70px'} height={'40px'} onPress={onClose}>
            저장
          </Button>
          <Button
            bg={color.white}
            borderColor={color.gray6}
            borderWidth={1}
            width={'70px'}
            height={'40px'}
            marginLeft={2}
            onPress={onClose}
          >
            <Text style={{ color: color.gray7 }}>취소</Text>
          </Button>
        </Modal.Footer>
      </Modal.Content>
    </Modal>
  );
}
