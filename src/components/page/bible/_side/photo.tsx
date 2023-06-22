import { useSelector } from 'react-redux';
import { useNativeNavigation } from '../../../../hooks';
import useWebview from '../../../../hooks/webview/useWebview';
import { Linking } from 'react-native';

export default function PhotoSubPage() {
  const { navigation } = useNativeNavigation();

  const states = useSelector((state: combineType) => state.index) as indexStateType;

  const uri = `${process.env.WEB_WIEW_BASE_URL}/bible/photo?book=${states.BOOK}&jang=${states.JANG}`;

  const onMessage = (e: any) => {
    const { name, url, link } = e;

    if (!!name && name === '광고') {
      Linking.openURL(link);
    } else {
      onPress({ name: name, img: url });
    }
  };
  const { WebView } = useWebview({ uri, onMessage });

  const onPress = ({ name, img }: { name: string; img: string }) => {
    navigation.navigate('PhotoDetailScreen', { name, img });
  };

  return <>{WebView}</>;
}
