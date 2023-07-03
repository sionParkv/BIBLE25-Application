import { Button, Modal, Text } from 'native-base';
import { color } from '../../utils';

interface Props {
  isOpen: boolean;
  onSave: () => void;
  onClose: () => void;
}
const fontNames = [
  'CarroisGothicSC-Regular',
  'Calligrapher',
  'Century Gothic',
  'Century Schoolbook',
  'Cezanne',
  'CG Omega',
  'CG Times',
  'Charlesworth',
  'Chaucer',
  'Clarendon ',
  'Condensed',
  'Comic Sans MS',
  'Copperplate '
];
export default function FontSelectModal({ isOpen, onSave, onClose }: Props) {
  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <Modal.Content maxWidth="400px">
        <Modal.CloseButton />
        <Modal.Header borderBottomWidth={0}>글꼴선택</Modal.Header>

        <Modal.Body>
          {fontNames.map((data) => (
            <Text key={data}>{data}</Text>
          ))}
        </Modal.Body>
        <Modal.Footer borderTopWidth={0}>
          <Button.Group space={2}>
            <Button variant={'biblebtn'} color={color.white} onPress={onSave}>
              {/*   <Text color={color.white}> */}선택{/* </Text> */}
            </Button>

            <Button variant="ghost" colorScheme="blueGray" onPress={onClose}>
              취소
            </Button>
          </Button.Group>
        </Modal.Footer>
      </Modal.Content>
    </Modal>
  );
}
