import { useSelector } from 'react-redux';
import { useNativeNavigation } from '../../../../hooks';
import useWebview from '../../../../hooks/webview/useWebview';
import { Linking } from 'react-native';
import { defaultStorage } from '../../../../utils/mmkv';

export default function PhotoSubPage() {
  const { navigation } = useNativeNavigation();

  const BOOK = defaultStorage.getNumber('bible_book') ?? 1;
  const JANG = defaultStorage.getNumber('bible_jang') ?? 1;

  const uri = `${process.env.WEB_WIEW_BASE_URL}/bible/photo?book=${BOOK}&jang=${JANG}`;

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
