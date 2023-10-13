import { useEffect, useState } from 'react';
import { useBaseStyle, useNativeNavigation } from '../../../hooks';
import useWebview from '../../../hooks/webview/useWebview';
import FooterLayout from '../../layout/footer/footer';
import { useIsFocused } from '@react-navigation/native';
import HomeHeaderLayout from '../../layout/header/homeHeader';
import { Box, StatusBar } from 'native-base';

export default function CommonScreen() {
  const { color } = useBaseStyle();
  const { route, navigation } = useNativeNavigation();
  const SUB_URL = route.params as any;
  const [uri, setUri] = useState<string>('');
  // const uri = process.env.NODE_ENV === 'production' ? process.env.WEB_WIEW_BASE_URL! : process.env.DEV_WIEW_BASE_URL!;

  const isFocused = useIsFocused();

  useEffect(() => {
    const routeUri = `${process.env.WEB_WIEW_BASE_URL}/${SUB_URL?.data}`;
    console.log('route url', routeUri);
    isFocused ? setUri(routeUri) : setUri('');

  }, [isFocused, SUB_URL]);

  const onMessage = (event: any) => {
    const { side, name } = event;
    console.log(event);
    !!name && name === 'main' && navigation.goBack();
  };

  const { WebView } = useWebview({
    uri,
    onMessage
  });

  return (
    <>
      {String(SUB_URL?.data).includes('search') ? (
        <HomeHeaderLayout />
      ) : (
        <>
          <StatusBar barStyle="light-content" />
          <Box safeAreaTop bg={color.status} />
        </>
      )}
      {WebView}
      <FooterLayout />
    </>
  );
}
