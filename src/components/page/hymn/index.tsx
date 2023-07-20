import WebView from 'react-native-webview';
import FooterLayout from '../../layout/footer/footer';
import useWebview from '../../../hooks/webview/useWebview';
import { useBaseStyle, useNativeNavigation } from '../../../hooks';
import { Box, StatusBar } from 'native-base';
import { useIsFocused } from '@react-navigation/native';
import { useEffect, useState } from 'react';
import { Linking } from 'react-native';

export default function HymnScreen() {
  const [uri, setUri] = useState<string>('');

  const { color } = useBaseStyle();

  const { navigation } = useNativeNavigation();

  const isFocused = useIsFocused();

  useEffect(() => {
    isFocused
      ? setUri(`${process.env.WEB_WIEW_BASE_URL}/hymn/list`)
      : setUri('');
  }, [isFocused]);

  const onMessage = (event: any) => {
    const { name, link } = event;
    name && name === '성경' && navigation.navigate('BibleScreen', {});
    name && name === 'main' && navigation.goBack();
    // name && name === '광고' && Linking.openURL(link);
    name && name === '광고' && navigation.navigate('WordScreen', {
      data: { uri: link, back: true }
    });
  };

  const { WebView, currentUrl } = useWebview({ uri, onMessage });

  return (
    <>
      <StatusBar barStyle="light-content" />
      <Box safeAreaTop bg={color.status} />
      {WebView}
      {isNaN(Number(currentUrl.split('/')?.[4])) && <FooterLayout />}
    </>
  );
}
