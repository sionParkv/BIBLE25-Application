import { useEffect, useState } from 'react';
import { useNativeNavigation } from '../../../hooks';
import useWebview from '../../../hooks/webview/useWebview';
import FooterLayout from '../../layout/footer/footer';
import { useIsFocused } from '@react-navigation/native';
import SectionHeaderLayout from '../../layout/header/sectionHeader';

export default function WordScreen() {
  const [uri, setUri] = useState<string>(``);

  const { navigation, route } = useNativeNavigation();
  const [back, setBack] = useState<boolean>(false);
  const isFocused = useIsFocused();

  useEffect(() => {
    const data = route.params as any;
    const routeUri = data?.data?.uri;

    routeUri
      ? isFocused
        ? setUri(routeUri)
        : setUri('')
      : isFocused
      ? setUri(`${process.env.WEB_WIEW_BASE_URL}/malsumlist`)
      : setUri('');

    setBack(data?.data?.back ? data?.data?.back : false);
  }, [route, isFocused]);

  const onMessage = (event: any) => {
    const { side, name } = event;
    name && name === 'main' && navigation.navigate('HomeScreen', {});
    side && navigation.toggleDrawer();
  };

  const { WebView } = useWebview({ uri, onMessage });

  return (
    <>
      {back && (
        <SectionHeaderLayout
          {...{
            name: '',
            type: 'back',
            darkmode: false,
            advertise: false,
          }}
        />
      )}
      {WebView}
      {!back && <FooterLayout />}
    </>
  );
}
