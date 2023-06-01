import React, { useRef, useState } from 'react';
import { Box, ScrollView } from 'native-base';
import Advertisting from '../../section/advertising';
import Navigation from '../../section/snb';
import HomeHeaderLayout from '../../layout/header/homeHeader';
import FooterLayout from '../../layout/footer/footer';
import useWebview from '../../../hooks/webview/useWebview';
import useDBSql from '../../../dbsql/dbsql';

export default function HomeScreen() {
  const [hide, setHide] = useState<boolean>(true);

  const uri = process.env.WEB_WIEW_BASE_URL ?? '';

  const onMessage = () => {
    setHide((pre) => !pre);
  };

  const { WebView } = useWebview({ uri, onMessage });

  const a: any = useDBSql();

  return (
    <>
      <HomeHeaderLayout />
      <ScrollView>
        <Box style={{ height: 3000 }}>
          <Advertisting />
          {hide && <Navigation />}
          {WebView}
        </Box>
      </ScrollView>
      <FooterLayout />
    </>
  );
}
