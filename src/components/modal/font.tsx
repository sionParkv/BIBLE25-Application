import { Button, Modal, Text } from 'native-base';
import { TouchableOpacity } from 'react-native';
import { color, FONT_LIST } from '../../utils';

interface Props {
  isOpen: boolean;
  onSave: () => void;
  onClose: () => void;
}

export default function FontSelectModal({ isOpen, onSave, onClose }: Props) {
  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <Modal.Content>
        <Modal.CloseButton />
        <Modal.Header borderBottomWidth={1}>글꼴선택</Modal.Header>

        <Modal.Body>
          <Text size={14}>as</Text>

          {FONT_LIST.map(({ name, origin }) => (
            <TouchableOpacity key={origin}>
              <Text size={14}>{name}</Text>

            </TouchableOpacity>
          ))}
        </Modal.Body>

        <Modal.Footer borderTopWidth={1}>
          <Button.Group space={2}>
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
