import {
  Box,
  Button,
  Image,
  Modal,
  Text,
  View,
  useDisclose
} from 'native-base';
import { useBaseStyle } from '../../hooks';
import { StyleSheet } from 'react-native';
import { isEmpty } from 'lodash';

interface Props {
  data: any;
  isOpen: boolean;
  onClose: () => void;
}

export default function ExitModal({ data, isOpen, onClose }: Props) {
  return (
    <>
      <Modal isOpen={isOpen} onClose={onClose} zIndex={20}>
        <Modal.Content
          minHeight={600}
          width={'100%'} /* paddingX={2} */ /* zIndex={20} */
        >
          <Modal.CloseButton />
          <Modal.Header borderBottomColor={'#F5F5F5'}>
            <Text fontSize={'18px'} fontWeight={500}>
              바이블 25
            </Text>
          </Modal.Header>
          <View style={styles.container}>
            {!isEmpty(data) && (
              <Image
                source={{
                  uri: data
                }}
                style={styles.webview}
                alt={'alt'}
              />
            )}
          </View>
          <Button
            borderRadius={0}
            height={'40px'}
            backgroundColor={'#2AC1BC'}
            onPress={onClose}
          >
            닫기
          </Button>
        </Modal.Content>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1
  },
  webview: {
    flex: 1
  }
});
