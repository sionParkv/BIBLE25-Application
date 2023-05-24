import React from 'react';
import { Box, ScrollView, Stack } from 'native-base';
import { WebView } from 'react-native-webview';
import Advertisting from '../../section/advertising';
import Navigation from '../../section/navigation';
import { TouchableWithoutFeedback } from 'react-native';

export default function HomeScreen() {
  return (
    <ScrollView>
      <Box style={{ height: 3000 }}>
        <Advertisting />
        <Navigation />
        <WebView source={{ uri: process.env.WEB_WIEW_BASE_URL ?? '' }} />
      </Box>
    </ScrollView>
  );
}
