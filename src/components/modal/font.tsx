import { Button, Modal, Text } from 'native-base';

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
  'Copperplate ',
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
            <Button onPress={onSave}>Save</Button>

            <Button variant="ghost" colorScheme="blueGray" onPress={onClose}>
              Cancel
            </Button>
          </Button.Group>
        </Modal.Footer>
      </Modal.Content>
    </Modal>
  );
}
