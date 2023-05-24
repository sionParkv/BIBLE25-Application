import React from 'react';
import { Box, Stack } from 'native-base';
import { WebView } from 'react-native-webview';
import { TouchableOpacity } from 'react-native-gesture-handler';
import { Text } from 'react-native';
import useDBSql from '../../../dbsql/dbsql';

export default function HomeScreen() {
  const bibleData = useDBSql();
  console.log('bible contents', bibleData);

  return (
    <>
      <TouchableOpacity>
        <Text>bible Test button</Text>
      </TouchableOpacity>
      <WebView
        source={{ uri: process.env.WEB_WIEW_BASE_URL ?? '' }}
        style={{ flex: 1 }}
      />
    </>
  );
}
