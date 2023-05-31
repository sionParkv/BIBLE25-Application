import React, { useRef, useState } from 'react';
import { Box, ScrollView, View } from 'native-base';
import { WebView } from 'react-native-webview';
import Advertisting from '../../section/advertising';
import Navigation from '../../section/snb';
import HomeHeaderLayout from '../../layout/header/homeHeader';
import FooterLayout from '../../layout/footer/footer';

export default function HomeScreen() {
  const [hide, setHide] = useState<boolean>(true);
  let webRef = useRef<WebView>(null);

  const handleSetRef = (_ref: any) => {
    webRef = _ref;
  };
  const onMessage = (e: any) => {
    const event = JSON.parse(e.nativeEvent.data);
    if (event) {
      setHide((pre) => !pre);
    }
  };

  return (
    <>
      <HomeHeaderLayout />
      <ScrollView>
        <Box style={{ height: 3000 }}>
          <Advertisting />
          {hide && <Navigation />}
          <WebView
            webRef={handleSetRef}
            source={{ uri: process.env.DEV_WIEW_BASE_URL ?? '' }}
            onMessage={onMessage}
          />
        </Box>
      </ScrollView>
      <FooterLayout />
    </>
  );
}
