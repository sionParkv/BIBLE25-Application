import WebView from 'react-native-webview';
import FooterLayout from '../../layout/footer/footer';
import useWebview from '../../../hooks/webview/useWebview';
import { useBaseStyle, useNativeNavigation } from '../../../hooks';
import { Box, StatusBar } from 'native-base';
import { useIsFocused } from '@react-navigation/native';
import { useEffect, useState } from 'react';
import BannerAdComponent from "../../../adforus";
import {Text} from "react-native";


export default function HymnScreen() {
  // const [uri, setUri] = useState<string>('');
  const uri = process.env.WEB_WIEW_BASE_URL!;
  // process.env.NODE_ENV === 'production' ? : process.env.DEV_WIEW_BASE_URL!
  const { color } = useBaseStyle();

  const { navigation } = useNativeNavigation();

  const isFocused = useIsFocused();

  // useEffect(() => {
  //   isFocused
  //     ? setUri(`${process.env.WEB_WIEW_BASE_URL}/hymn/list`)
  //     : setUri('');
  // }, [isFocused]);

  const onMessage = (event: any) => {
    const { name, link } = event;
    name && name === '성경' && navigation.navigate('BibleScreen', {});
    name && name === 'main' && navigation.goBack();
    // name && name === '광고' && Linking.openURL(link);
    name && name === 'billboard' && navigation.navigate('WordScreen', {
      data: { uri: link, back: true }
    });
  };

  const { WebView, currentUrl } = useWebview({ uri: uri + '/hymn/list', onMessage });

  return (
    <>
      <StatusBar barStyle="light-content" />
      <Box safeAreaTop bg={color.status} />

      {WebView}
      <BannerAdComponent/>
      {isNaN(Number(currentUrl.split('/')?.[4])) && <FooterLayout />}
    </>
  );
}
