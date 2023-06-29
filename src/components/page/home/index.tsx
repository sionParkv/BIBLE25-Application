import React, { useEffect, useRef, useState } from 'react';
import { Box, ScrollView, useDisclose } from 'native-base';
import Advertisting from '../../section/advertising';
import Navigation from '../../section/snb';
import HomeHeaderLayout from '../../layout/header/homeHeader';
import FooterLayout from '../../layout/footer/footer';
import useWebview from '../../../hooks/webview/useWebview';
import { useNativeNavigation, useSwrMutate } from '../../../hooks';
import { api } from '../../../api/define';
import FirstModal from '../../modal/first';
import { Linking } from 'react-native';
import SplashScreen from 'react-native-splash-screen';
import { createSqls } from '../../../utils';
import { useDispatch, useSelector } from 'react-redux';
import { baseAxios } from '../../../api';
import { advertSlice } from '../../../provider/redux/slice';
import { isEmpty } from 'lodash';

export default function HomeScreen() {
  const [hide, setHide] = useState<boolean>(true);

  const { data } = useSwrMutate({
    apiUrl: [api.POST_MARKET_NATIVE_HOME, api.POST_MARKET_NATIVE_HOME],
    res: [{ page: 1 }, { page: 2 }],
  });

  const [uri] = useState<string>(process.env.WEB_WIEW_BASE_URL ?? '');

  const { navigation } = useNativeNavigation();

  const { isOpen, onOpen, onClose } = useDisclose();

  const advertState = useSelector((state: combineType) => state.advert) as advertType;

  const dispatch = useDispatch();

  useEffect(() => {
    Promise.all(createSqls)
      .then((res) => console.log(res, 'setting 테이블 생성'))
      .catch(() => console.log('테이블이 이미 생성됨'))
      .finally(() => {
        onOpen();
        SplashScreen.hide();
      });

    if (isEmpty(advertState)) {
      (async () => {
        const result = await baseAxios.get(api.GET_MARKET_NATIVE_BIBLE);
        dispatch(advertSlice.actions.in(result.data.data));
      })();
    }

    return () => {};
  }, []);

  const onMessage = (event: any) => {
    if (event?.key === 'billBoard') {
      navigation.navigate('WordScreen', { data: { uri: event?.url, back: true } });
    } else {
      if (event?.name === '광고') {
        Linking.openURL(event?.link ?? '');
      } else {
        navigation.navigate('WordScreen', { data: { uri: event?.url } });
      }
    }
  };

  const { WebView } = useWebview({ uri, onMessage });

  return (
    <>
      <HomeHeaderLayout />
      {/*  <ScrollView>
        <Box style={{ height: 3670 }}>
          <Advertisting data={data?.[0]?.data?.data} type={'slider'} isValidating={false} />
          {hide && <Navigation />} */}
      {WebView}
      {/*     </Box>
      </ScrollView> */}
      <FirstModal data={data?.[1]?.data?.data} isOpen={isOpen} onClose={onClose} />
      <FooterLayout />
    </>
  );
}
