import { Box, HStack, Text, VStack } from 'native-base';
import WebView from 'react-native-webview';
import useWebview from '../../../../hooks/webview/useWebview';
import { useSelector } from 'react-redux';
import { Linking } from 'react-native';
import { defaultStorage } from '../../../../utils/mmkv';

export default function StudySubPage() {
  const BOOK = defaultStorage.getNumber('bible_book') ?? 1;
  const JANG = defaultStorage.getNumber('bible_jang') ?? 1;

  const uri = `${process.env.WEB_WIEW_BASE_URL}/bible/study?book=${BOOK}&jang=${JANG}`;
  const onMessage = (event: any) => {
    const { link, name } = event;
    !!name && name === '광고' && Linking.openURL(link);
  };

  const { WebView } = useWebview({ uri, onMessage });

  return <>{WebView}</>;
}
