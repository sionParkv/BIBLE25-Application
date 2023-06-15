import { Modal, Text, View, useDisclose } from 'native-base';
import { useBaseStyle, useSwrMutate } from '../../hooks';
import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { WebView } from 'react-native-webview';
import { StyleSheet } from 'react-native';
import { isEmpty } from 'lodash';
import { api } from '../../api/define';

interface Props {
  data: any;
}

export default function FirstModal({ data }: Props) {
  const states = useSelector((state: combineType) => state.menu) as menuStateType;
  const { note } = states.option;
  console.log(data);

  console.log(data);
  const { isOpen, onClose } = useDisclose(true);

  return (
    <>
      {!isEmpty(data) && (
        <Modal isOpen={isOpen} onClose={onClose}>
          <Modal.Content height={'100%'} width={'100%'}>
            <Modal.CloseButton />
            <Modal.Header borderBottomColor={'#F5F5F5'}>
              <Text fontSize={'18px'} fontWeight={500}>
                바이블 25 광고
              </Text>
            </Modal.Header>
            <View style={styles.container}>
              <WebView
                source={{
                  uri: data?.[0]?.image,
                }}
                style={styles.webview}
              />
            </View>
          </Modal.Content>
        </Modal>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  webview: {
    flex: 1,
  },
});
