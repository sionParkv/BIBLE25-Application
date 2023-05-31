import React, { useEffect } from 'react';
import { Box, Stack } from 'native-base';
import { WebView } from 'react-native-webview';
import { TouchableOpacity } from 'react-native-gesture-handler';
import { Text } from 'react-native';
import useDBSql from '../../../dbsql/dbsql';
import { runSQL } from '../../../dbsql/dbutil';


export default function HomeScreen() {
  const a: any = useDBSql();
  const b = async (a: any) => {
    await console.log(a, 'asdasd');
  };

  useEffect(() => {
    b(a);
  }, [a]);

  const OnPress = () => {
    runSQL('HKJV', 1, 1);
  };

  return (
    <>
      {/*
      <TouchableOpacity onPress={OnPress}>
        <Text>bible Test button</Text>
      </TouchableOpacity>
      <WebView
        source={{ uri: process.env.WEB_WIEW_BASE_URL ?? '' }}
        style={{ flex: 1 }}
      />*/}

      <HomeHeaderLayout />
      <ScrollView>
        <Box style={{ height: 3000 }}>
          <Advertisting />
          <Navigation />
          <WebView source={{ uri: process.env.DEV_WIEW_BASE_URL ?? '' }} />
        </Box>
      </ScrollView>

      <FooterLayout />
    </>
  );
}
