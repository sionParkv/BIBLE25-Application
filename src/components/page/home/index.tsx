import React, { useRef, useState } from 'react';
import { Box, ScrollView } from 'native-base';
import Advertisting from '../../section/advertising';
import Navigation from '../../section/snb';
import HomeHeaderLayout from '../../layout/header/homeHeader';
import FooterLayout from '../../layout/footer/footer';
import useWebview from '../../../hooks/webview/useWebview';
import { useNativeNavigation, useSwrFetcher, useSwrMutate } from '../../../hooks';
import { api } from '../../../api/define';

export default function HomeScreen() {
  const [hide, setHide] = useState<boolean>(true);

  const { data } = useSwrMutate({ apiUrl: api.POST_MARKET_NATIVE_HOME, res: { page: 1 } });

  const [uri, setUri] = useState<string>(process.env.WEB_WIEW_BASE_URL ?? '');

  const { navigation } = useNativeNavigation();

  const onMessage = (event: any) => {
    const { url } = event;

    url && navigation.navigate('WordScreen', { data: { uri: url } });
  };
  const { WebView } = useWebview({ uri, onMessage });

  return (
    <>
      <HomeHeaderLayout />
      <ScrollView>
        <Box style={{ height: 3400 }}>
          <Advertisting data={data} type={'slider'} />

          {hide && <Navigation />}
          {WebView}
        </Box>
      </ScrollView>
      <FooterLayout />
    </>
  );
}
