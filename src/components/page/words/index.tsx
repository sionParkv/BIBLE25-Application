import { useEffect, useState } from 'react';
import { useBaseStyle, useNativeNavigation } from '../../../hooks';
import useWebview from '../../../hooks/webview/useWebview';
import FooterLayout from '../../layout/footer/footer';
import { useIsFocused } from '@react-navigation/native';
import SectionHeaderLayout from '../../layout/header/sectionHeader';
import { Box, StatusBar } from 'native-base';
import { Linking } from 'react-native';

export default function WordScreen() {
  const { navigation, route } = useNativeNavigation();
  const [uri, setUri] = useState<string>(``);
  // const uri = route?.params?.data.uri ? route?.params?.data.uri : process.env.DEV_WIEW_BASE_URL!;
  const { color } = useBaseStyle();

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
    const { side, name, link } = event;
    name && name === 'main' && navigation.navigate('HomeScreen', {});
    name &&
      name === 'billboard' &&
      Linking.openURL(link);
    // navigation.navigate('WordScreen', {
    //   data: { uri: link, back: true }
    // });

    side && navigation.toggleDrawer();
  };

  const { WebView } = useWebview({ uri, onMessage });

  return (
    <>
      <StatusBar barStyle="light-content" />
      <Box safeAreaTop bg={color.status} />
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
