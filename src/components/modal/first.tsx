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
import { useDispatch, useSelector } from 'react-redux';

interface Props {
  data: any;
  isOpen: boolean;
  onClose: () => void;
}

export default function FirstModal({ data, isOpen, onClose }: Props) {
  const { opacity } = useBaseStyle();

  const dispatch = useDispatch();

  return (
    <>
      {!isEmpty(data) && (
        <Modal isOpen={isOpen} onClose={onClose} zIndex={20}>
          <Modal.Content
            minHeight={600}
            width={'100%'} /* paddingX={2} */ /* zIndex={20} */
          >
            <Modal.CloseButton />
            <Modal.Header borderBottomColor={'#F5F5F5'}>
              <Text fontSize={'18px'} fontWeight={500}>
                바이블 25 후원광고
              </Text>
            </Modal.Header>
            <View style={styles.container} /* padding={5} */>
              <Image
                // width={'100%'}
                height={'100%'}
                source={{
                  uri: data?.[0]?.image
                }}
                // style={styles.webview}
                alt={'alt'}
              />
            </View>
            {/* <Box bg={'#ffff'} height={'40px'} > */}
            {/* <Button
              borderRadius={0}
              height={'40px'}
              backgroundColor={'#2AC1BC'}
              onPress={onClose}
            >
              닫기
            </Button> */}
            {/* </Box> */}
          </Modal.Content>
        </Modal>
      )}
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
