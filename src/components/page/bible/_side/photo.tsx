import { Image, Text, VStack } from 'native-base';
import { TouchableOpacity } from 'react-native-gesture-handler';
import { useNativeNavigation } from '../../../../hooks';
import WebView from 'react-native-webview';
import { useRef } from 'react';

export default function PhotoSubPage() {
  const { navigation } = useNativeNavigation();
  let webRef = useRef<WebView>(null);

  const handleSetRef = (_ref: any) => {
    webRef = _ref;
  };
  const onMessage = (e: any) => {
    const event = JSON.parse(e.nativeEvent.data);
    if (event) {
      const { name, url } = event;
      onPress({ name: name, img: url });
    }
  };

  const onPress = ({ name, img }: { name: string; img: string }) => {
    navigation.navigate('PhotoDetailScreen', { name, img });
  };

  const url = `${process.env.WEB_WIEW_BASE_URL}/bible/photo`;

  return <WebView webRef={handleSetRef} source={{ uri: url }} onMessage={onMessage} />;
}
