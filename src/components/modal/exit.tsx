import { Box, Button, Flex, Modal, Text } from 'native-base';
// import { useBaseStyle, useSwrMutate } from '../../hooks';
import { Linking, StyleSheet } from 'react-native';
import WebView from 'react-native-webview';

interface Props {
  isOpen: boolean;
  onCancel: () => void;
  onClose: () => void;
}

export default function ExitModal({ isOpen, onCancel, onClose }: Props) {
  const handleMoreButtonClick = () => {
    const moreUrl = 'https://link.coupang.com/a/bBOdxK';
    Linking.openURL(moreUrl).catch((err) =>
      console.error('URL을 열 수 없습니다.', err)
    );
  };
  return (
    <>
      <Modal isOpen={isOpen} onClose={onCancel} zIndex={20}>
        <Modal.Content height={500} width={300}>
          <Box width={300} height={'30%'}>
            <WebView
              source={{
                uri: 'https://ads-partners.coupang.com/widgets.html?id=779092&template=carousel&trackingCode=AF9183264&subId=&width=320&height=100&tsource='
              }}
            />
          </Box>
          <Box width={300} height={'30%'}>
            <WebView
              source={{
                uri: 'https://ads-partners.coupang.com/widgets.html?id=779093&template=carousel&trackingCode=AF9183264&subId=&width=320&height=100&tsource='
              }}
            />
          </Box>
          <Box width={300} height={'30%'}>
            <WebView
              source={{
                uri: 'https://ads-partners.coupang.com/widgets.html?id=779094&template=carousel&trackingCode=AF9183264&subId=&width=320&height=100&tsource='
              }}
            />
          </Box>
          <Box bg={'#fff'} height={'10%'}>
            <Flex gap={'5px'} bg={'#fff'} flexDirection={'row'}>
              <Button
                width={'50%'}
                borderRadius={0}
                height={'100%'}
                backgroundColor={'#f1f1f1'}
                onPress={onClose}
              >
                <Text color={'#323232'} fontWeight={'bold'}>
                  닫기
                </Text>
              </Button>
              <Button
                width={'50%'}
                borderRadius={0}
                height={'100%'}
                backgroundColor={'#f1f1f1'}
                onPress={handleMoreButtonClick}
              >
                <Text color={'#323232'} fontWeight={'bold'}>
                  더보기
                </Text>
              </Button>
            </Flex>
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
