import { Linking } from 'react-native';
import useWebview from '../../../../hooks/webview/useWebview';
import { defaultStorage } from '../../../../utils/mmkv';
import { useNativeNavigation } from '../../../../hooks';

interface Props {
  uri: string;
}

export default function OtherPage({ uri }: Props) {
  const { navigation } = useNativeNavigation();

  const onPress = ({ name, img }: { name: string; img: string }) => {
    navigation.navigate('PhotoDetailScreen', { name, img });
  };

  const onMessage = (e: any) => {
    const { name, url, link } = e;

    if (!!name && name === 'billboard') {
      Linking.openURL(link);
      // navigation.navigate('WordScreen', {
      //   data: { uri: link, back: true }
      // });
    } else {
      onPress({ name: name, img: url });
    }
  };
  const { WebView } = useWebview({ uri, onMessage });

  return <>{WebView}</>;
}
