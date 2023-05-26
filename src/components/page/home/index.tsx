import React from 'react';
import { Box, ScrollView, View } from 'native-base';
import { WebView } from 'react-native-webview';
import Advertisting from '../../section/advertising';
import Navigation from '../../section/snb';
import HomeHeaderLayout from '../../layout/header/homeHeader';
import { Text } from 'react-native-svg';
import FooterLayout from '../../layout/footer/footer';

export default function HomeScreen() {
  return (
    <>
      <HomeHeaderLayout />
      <ScrollView>
        <Box style={{ height: 3000 }}>
          <Advertisting />
          <Navigation />
          <WebView source={{ uri: process.env.WEB_WIEW_BASE_URL ?? '' }} />
        </Box>
      </ScrollView>

      <FooterLayout />
    </>
  );
}
