import { useEffect, useState } from 'react';
import { useNativeNavigation } from '../../../hooks';
import useWebview from '../../../hooks/webview/useWebview';
import FooterLayout from '../../layout/footer/footer';
import { useIsFocused } from '@react-navigation/native';
import SectionHeaderLayout from '../../layout/header/sectionHeader';
import { Linking } from 'react-native';

export default function WordScreen() {
  const [uri, setUri] = useState<string>(``);

  const { navigation, route } = useNativeNavigation();
  const [back, setBack] = useState<boolean>(false);
  const isFocused = useIsFocused();

  useEffect(() => {
    const data = route.params as any;
    const routeUri = data?.data?.uri;

    console.log(route.params);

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
    const { side, name, link } = event;
    console.log(event);
    name && name === 'main' && navigation.navigate('HomeScreen', {});
    name && name === '광고' && Linking.openURL(link);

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
            darkmode: false
          }}
        />
      )}
      {WebView}
      {!back && <FooterLayout />}
    </>
  );
}
