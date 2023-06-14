import { useEffect, useState } from 'react';
import { useNativeNavigation } from '../../../hooks';
import useWebview from '../../../hooks/webview/useWebview';
import FooterLayout from '../../layout/footer/footer';

export default function WordScreen() {
  const [uri, setUri] = useState<string>(`${process.env.WEB_WIEW_BASE_URL}/malsumlist`);

  const { navigation, route } = useNativeNavigation();

  useEffect(() => {
    const data = route.params as any;
    const uri = data?.data?.uri;
    uri ? setUri(uri) : setUri(`${process.env.WEB_WIEW_BASE_URL}/malsumlist`);
  }, [route]);

  const onMessage = (event: any) => {
    const { side } = event;
    console.log(event);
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
