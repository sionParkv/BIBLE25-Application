import React from 'react';
import { Box, Stack } from 'native-base';
import { WebView } from 'react-native-webview';

export default function HomeScreen() {
  return (
    <>
      <WebView source={{ uri: process.env.WEB_WIEW_BASE_URL ?? '' }} style={{ flex: 1 }} />
    </>
  );
}
