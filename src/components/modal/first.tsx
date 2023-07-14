import { Box, Button, Image, Modal, Text, View } from 'native-base';
import { Linking, StyleSheet, TouchableOpacity } from 'react-native';
import { isEmpty } from 'lodash';
import { api } from '../../api/define';
import { moveMessagePortToContext } from 'worker_threads';
import { useSwrMutate } from '../../hooks';
import axios from 'axios';
import { baseAxios } from '../../api';

interface Props {
  data: any;
  isOpen: boolean;
  onClose: () => void;
}

export default function FirstModal({ data, isOpen, onClose }: Props) {
  const onPressImage = () => {
    console.log('image press', data?.[0]?.id);
    baseAxios.post(api.POST_BANNER_CLICK, { id: data?.[0]?.id });
    Linking.openURL(data?.[0]?.link);
  };

  return (
    <>
      {!isEmpty(data) && (
        <Modal isOpen={isOpen} onClose={onClose} zIndex={20}>
          <Modal.Content
            minHeight={600}
            width={'100%'} /* paddingX={2} */ /* zIndex={20} */
          >
            {/*<Modal.CloseButton />
            <Modal.Header borderBottomColor={'#F5F5F5'}>
              <Text fontSize={'18px'} fontWeight={500}>
                바이블 25 후원광고
              </Text>
            </Modal.Header> */}
            <View style={styles.container} /* padding={5} */>
              <TouchableOpacity onPress={() => onPressImage()}>
                <Image
                  height={'100%'}
                  source={{
                    uri: data?.[0]?.image
                  }}
                  alt={'alt'}
                />
              </TouchableOpacity>
            </View>
            <Box bg={'#ffff'} height={'50px'}>
              <Button
                borderRadius={0}
                height={'50px'}
                backgroundColor={'#2AC1BC'}
                onPress={onClose}
              >
                닫기
              </Button>
            </Box>
          </Modal.Content>
        </Modal>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1
  }
});
