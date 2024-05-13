import { Box, Button, Modal } from 'native-base';
// import { useBaseStyle, useSwrMutate } from '../../hooks';
import { StyleSheet } from 'react-native';
import WebView from 'react-native-webview';

interface Props {
  isOpen: boolean;
  onCancel: () => void;
  onClose: () => void;
}

export default function ExitModal({ isOpen, onCancel, onClose }: Props) {
  return (
    <>
      <Modal isOpen={isOpen} onClose={onCancel} zIndex={20}>
        <Modal.Content height={500} width={300}>
          <Box width={'300px'} height={'150px'}>
            <WebView
              source={{
                uri: 'https://ads-partners.coupang.com/widgets.html?id=778563&template=carousel&trackingCode=AF1619078&subId=&width=320&height=100&tsource='
              }}
            />
          </Box>
          <Box width={'300px'} height={'150px'}>
            <WebView
              source={{
                uri: 'https://ads-partners.coupang.com/widgets.html?id=778606&template=carousel&trackingCode=AF1619078&subId=&width=320&height=100&tsource='
              }}
            />
          </Box>
          <Box width={'300px'} height={'150px'}>
            <WebView
              source={{
                uri: 'https://ads-partners.coupang.com/widgets.html?id=778582&template=carousel&trackingCode=AF1619078&subId=&width=320&height=100&tsource='
              }}
            />
          </Box>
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
