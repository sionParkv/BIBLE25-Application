import { useEffect, useState } from 'react';
import { useNativeNavigation } from '../../../hooks';
import useWebview from '../../../hooks/webview/useWebview';
import FooterLayout from '../../layout/footer/footer';
import { Button } from 'native-base';

export default function CommonScreen() {
  const { navigation, route } = useNativeNavigation();
  const SUB_URL = route.params as any;
  const [uri, setUri] = useState<string>('');

  /*   useEffect(() => {
    const uri = `${process.env.WEB_WIEW_BASE_URL}/${SUB_URL?.data}`;
    setUri(uri);
  }, [route]) */ const onMessage = (event: any) => {
    const { side } = event;
    console.log(event);
    side && navigation.toggleDrawer();
  };
  const { WebView } = useWebview({
    uri: `${process.env.WEB_WIEW_BASE_URL}/${SUB_URL?.data}`,
    onMessage,
  });

  return (
    <>
      {WebView}
      <FooterLayout />
    </>
  );
}
