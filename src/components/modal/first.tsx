import {
  Button,
  FormControl,
  HStack,
  IconButton,
  Input,
  Modal,
  Text,
  TextArea,
  View
} from 'native-base';
import EntypoIcon from 'react-native-vector-icons/Entypo';
import { useBaseStyle } from '../../hooks';
import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { menuSlice } from '../../provider/redux/slice';
import { WebView } from 'react-native-webview';
import { StyleSheet } from 'react-native';

export default function FirstModal() {
  const { color } = useBaseStyle();
  const states = useSelector(
    (state: combineType) => state.menu
  ) as menuStateType;
  const dispatch = useDispatch();
  const { note } = states.option;

  const [modalIsVisible, setModalIsVisible] = useState(true);
  // 모달 열기
  function startAddGoalHandler() {
    setModalIsVisible(true);
  }
  // 모달 닫기
  function endAddGaolHandler() {
    setModalIsVisible(false);
  }

  const onClose = () => {
    endAddGaolHandler();
  };

  return (
    <Modal isOpen={modalIsVisible} onClose={onClose}>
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
              uri: 'https://bible25-data.s3.ap-northeast-2.amazonaws.com/market/bible25-02.png'
            }} // 원하는 웹사이트 주소 입력
            style={styles.webview}
          />
        </View>
      </Modal.Content>
    </Modal>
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
