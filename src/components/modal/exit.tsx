import {
  Box,
  Button,
  Image,
  Modal,
  Text,
  View,
  useDisclose
} from 'native-base';
import { useBaseStyle, useSwrMutate } from '../../hooks';
import { Linking, Pressable, StyleSheet, TouchableOpacity } from 'react-native';
import { isEmpty } from 'lodash';
import { color } from '../../utils';
import { Link } from '@react-navigation/native';
import { api } from '../../api/define';

interface Props {
  id: any;
  link: any;
  data: any;
  isOpen: boolean;
  onCancel: () => void;
  onClose: () => void;
}

export default function ExitModal({
  id,
  link,
  data,
  isOpen,
  onCancel,
  onClose
}: Props) {
  const { mutate } = useSwrMutate({
    apiUrl: api.POST_BANNER_CLICK,
    res: { id }
  });

  const onPressImage = () => {
    mutate();
    Linking.openURL(link);
    onClose();
  };
  return (
    <>
      <Modal isOpen={isOpen} onClose={onCancel} zIndex={20}>
        <Modal.Content minHeight={600} width={'100%'}>
          {/* <Modal.CloseButton />
          <Modal.Header borderBottomColor={'#F5F5F5'}>
            <Text fontSize={'18px'} fontWeight={500}>
              바이블 25
            </Text>
          </Modal.Header> */}

          <View style={styles.container}>
            {!isEmpty(data) && (
              <TouchableOpacity onPress={() => onPressImage()}>
                <Image
                  source={{
                    uri: data
                  }}
                  // style={styles.webview}
                  w={'100%'}
                  h={'100%'}
                  alt={'alt'}
                />
              </TouchableOpacity>
            )}
          </View>

          <Box flexDir={'row'}>
            {/* <Button
              borderRadius={0}
              borderRightWidth={1}
              borderRightColor={'white'}
              w={'50%'}
              height={'40px'}
              backgroundColor={'#2AC1BC'}
              onPress={onCancel}
            >
              <Text fontWeight={900} color={color.white} fontSize={14}>
                취 소
              </Text>
            </Button> */}

            <Button
              borderRadius={0}
              w={'100%'}
              height={'40px'}
              fontWeight={900}
              backgroundColor={'#2AC1BC'}
              onPress={onClose}
            >
              <Text fontWeight={900} color={color.white} fontSize={14}>
                종 료
              </Text>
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
  }
  // webview: {
  //   flex: 1
  // }
});
