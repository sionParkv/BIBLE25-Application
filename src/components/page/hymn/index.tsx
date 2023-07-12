import WebView from 'react-native-webview';
import FooterLayout from '../../layout/footer/footer';
import useWebview from '../../../hooks/webview/useWebview';
import { useBaseStyle, useNativeNavigation } from '../../../hooks';
import { Box, StatusBar } from 'native-base';
import { useIsFocused } from '@react-navigation/native';
import { useEffect, useState } from 'react';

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
    const { side, name } = event;
    console.log(event);
    name && name === '성경' && navigation.navigate('BibleScreen', {});
    name && name === 'main' && navigation.goBack();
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
