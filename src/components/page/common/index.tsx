import { useEffect, useState } from 'react';
import { useNativeNavigation } from '../../../hooks';
import useWebview from '../../../hooks/webview/useWebview';
import FooterLayout from '../../layout/footer/footer';
import { Button } from 'native-base';
import { useIsFocused } from '@react-navigation/native';

export default function CommonScreen() {
  const { navigation, route } = useNativeNavigation();
  const SUB_URL = route.params as any;
  const [uri, setUri] = useState<string>('');

  const isFocused = useIsFocused();

  useEffect(() => {
    const routeUri = `${process.env.WEB_WIEW_BASE_URL}/${SUB_URL?.data}`;
    isFocused ? setUri(routeUri) : setUri('');
  }, [isFocused]);

  const onMessage = (event: any) => {
    const { side } = event;
    side && navigation.toggleDrawer();
  };

  const { WebView } = useWebview({
    uri,
    onMessage,
  });

  return (
    <>
      {WebView}
      <FooterLayout />
    </>
  );
}
