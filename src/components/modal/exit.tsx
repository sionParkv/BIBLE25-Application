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
import { baseAxios } from '../../api';
import { useCallback } from 'react';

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
  const onPressImage = async () => {
    await baseAxios.post(api.POST_BANNER_CLICK, { id: id });
    Linking.openURL(link);
    return onClose();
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

          <Box bg={'#ffff'} height={'50px'}>
            <Button
              borderRadius={0}
              height={'50px'}
              backgroundColor={'#2AC1BC'}
              onPress={onClose}
            >
              종료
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
