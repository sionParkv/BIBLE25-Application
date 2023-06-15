import { useEffect, useState } from 'react';
import { useNativeNavigation } from '../../../hooks';
import useWebview from '../../../hooks/webview/useWebview';
import FooterLayout from '../../layout/footer/footer';
import { useIsFocused } from '@react-navigation/native';

export default function WordScreen() {
  const [uri, setUri] = useState<string>(``);

  const { navigation, route } = useNativeNavigation();

  const isFocused = useIsFocused();

  useEffect(() => {
    const data = route.params as any;
    const routeUri = data?.data?.uri;

    routeUri
      ? setUri(routeUri)
      : isFocused
      ? setUri(`${process.env.WEB_WIEW_BASE_URL}/malsumlist`)
      : setUri('');
  }, [route, isFocused]);

  const onMessage = (event: any) => {
    const { side } = event;

    side && navigation.toggleDrawer();
  };

  const { WebView } = useWebview({ uri, onMessage });

  return (
    <>
      {WebView}
      <FooterLayout />
    </>
  );
}
