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
  onCancel: () => void;
  onClose: () => void;
}

export default function ExitModal({ data, isOpen, onCancel, onClose }: Props) {
  return (
    <>
      <Modal isOpen={isOpen} onClose={onCancel} zIndex={20}>
        <Modal.Content minHeight={600} width={'100%'}>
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
          <Box flexDir={'row'}>
            <Button
              borderRadius={0}
              borderRightWidth={1}
              borderRightColor={'white'}
              w={'50%'}
              height={'40px'}
              backgroundColor={'#2AC1BC'}
              onPress={onCancel}
            >
              취소
            </Button>

            <Button
              borderRadius={0}
              w={'50%'}
              height={'40px'}
              backgroundColor={'#2AC1BC'}
              onPress={onClose}
            >
              확인
            </Button>
          </Box>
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
