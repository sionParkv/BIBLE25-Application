import { useEffect, useState } from 'react';
import { useBaseStyle, useNativeNavigation } from '../../../hooks';
import useWebview from '../../../hooks/webview/useWebview';
import FooterLayout from '../../layout/footer/footer';
import { useIsFocused } from '@react-navigation/native';
import SectionHeaderLayout from '../../layout/header/sectionHeader';
import { Linking } from 'react-native';
import { Box, StatusBar } from 'native-base';

export default function WordScreen() {
  const uri = process.env.NODE_ENV === 'production' ? process.env.WEB_WIEW_BASE_URL! : process.env.DEV_WIEW_BASE_URL!;

  const { navigation, route } = useNativeNavigation();

  const { color } = useBaseStyle();

  const [back, setBack] = useState<boolean>(false);
  const isFocused = useIsFocused();

  useEffect(() => {
    const data = route.params as any;
    setBack(data?.data?.back ? data?.data?.back : false);
  }, [route, isFocused]);

  const onMessage = (event: any) => {
    const { side, name, link } = event;
    name && name === 'main' && navigation.navigate('HomeScreen', {});
    name &&
      name === '광고' &&
      navigation.navigate('WordScreen', {
        data: { uri: link, back: true }
      });

    side && navigation.toggleDrawer();
  };

  const { WebView } = useWebview({ uri: uri + '/malsumlist', onMessage });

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
