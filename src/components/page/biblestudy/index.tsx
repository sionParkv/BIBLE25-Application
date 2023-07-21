import { Box, ScrollView, StatusBar, Text } from 'native-base';

import { useBaseStyle, useNativeNavigation } from '../../../hooks';
import { useEffect, useState } from 'react';
import useWebview from '../../../hooks/webview/useWebview';
import { useIsFocused } from '@react-navigation/native';
import FooterLayout from '../../layout/footer/footer';

export default function BibleStudyScreen() {
  const { color } = useBaseStyle();

  const [uri, setUri] = useState<string>('');

  const isFocused = useIsFocused();

  const { navigation } = useNativeNavigation();

  useEffect(() => {
    isFocused ? setUri(`${process.env.WEB_WIEW_BASE_URL}/lab`) : setUri('');
  }, [isFocused]);

  const onMessage = (event: any) => {
    const { name } = event;
    !!name && name === 'main' && navigation.goBack();
  };

  const { WebView } = useWebview({ uri, onMessage });

  return (
    <>
      <StatusBar barStyle="light-content" />
      <Box safeAreaTop bg={color.status} />
      {WebView}
      <FooterLayout />
    </>
  );
}
