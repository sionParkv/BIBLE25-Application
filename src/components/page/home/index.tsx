import React, { useEffect, useRef, useState } from 'react';
import { useDisclose } from 'native-base';
import Navigation from '../../section/snb';
import HomeHeaderLayout from '../../layout/header/homeHeader';
import FooterLayout from '../../layout/footer/footer';
import useWebview from '../../../hooks/webview/useWebview';
import { useNativeNavigation, useSwrMutate } from '../../../hooks';
import { api } from '../../../api/define';
import FirstModal from '../../modal/first';
import { AppState, BackHandler, Linking, Platform } from 'react-native';
import SplashScreen from 'react-native-splash-screen';
import { shallowEqual, useDispatch, useSelector } from 'react-redux';
import { baseAxios } from '../../../api';
import { advertSlice, linkSlice } from '../../../provider/redux/slice';
import { isEmpty } from 'lodash';
import ExitModal from '../../modal/exit';
import RNExitApp from 'react-native-exit-app';
import { defaultStorage } from '../../../utils/mmkv';

export default function HomeScreen() {
  const [exit, setExit] = useState<boolean>(false);

  const latlon = defaultStorage.getString('latlon')?.split('|');
  const appState = useRef(AppState.currentState);

  const latData = latlon?.[0] ?? 0;
  const lonData = latlon?.[1] ?? 0;

  const { data } = useSwrMutate({
    apiUrl: [
      api.POST_MARKET_NATIVE_HOME,
      api.POST_MARKET_NATIVE_HOME,
      api.POST_MARKET_NATIVE_HOME
    ],
    res: [
      { page: 1, lat: latData, lon: lonData },
      { page: 2, lat: latData, lon: lonData },
      { page: 3, lat: latData, lon: lonData }
    ]
  });
  const handleAppStateChange = (nextAppState: any) => {
    console.log('⚽️appState nextAppState', appState.current, nextAppState);
    if (
      appState.current.match(/inactive|background/) &&
      nextAppState === 'active'
    ) {
      console.log('⚽️⚽️App has come to the foreground!');
    }

    appState.current = nextAppState;
  };

  useEffect(() => {
    AppState.addEventListener('change', handleAppStateChange);
    return () => {};
  }, []);

  const [uri] = useState<string>(process.env.WEB_WIEW_BASE_URL ?? '');

  const { navigation, route } = useNativeNavigation();

  const { isOpen, onOpen, onClose } = useDisclose();

  const mapState = (state: combineType) => ({
    advertState: state.advert,
    linkState: state.link
  });

  const { advertState, linkState } = useSelector(mapState, shallowEqual);

  const dispatch = useDispatch();

  const exitApp = () => {
    BackHandler.exitApp();
    RNExitApp.exitApp();
    setExit(false);
  };

  const backAction = () => {
    if (route.name === 'HomeScreen') {
      setExit(true);
    }

    return true;
  };

  useEffect(() => {
    onOpen();
    SplashScreen.hide();

    if (isEmpty(advertState)) {
      (async () => {
        const url =
          api.GET_MARKET_NATIVE_BIBLE + `?lat=${latData}&lon=${lonData}`;
        const result = await baseAxios.get(url);
        dispatch(advertSlice.actions.in(result.data.data));
      })();
    }
    if (isEmpty(linkState[0].link) || isEmpty(linkState[1].link)) {
      (async () => {
        const url = api.GET_SUPPORT_LINK;
        const result = await baseAxios.get(url);

        const { data } = result.data;

        dispatch(linkSlice.actions.in(data));
      })();
    }
    BackHandler.addEventListener('hardwareBackPress', backAction);
    return () => {
      BackHandler.removeEventListener('hardwareBackPress', backAction);
    };
  }, []);

  const onMessage = (event: any) => {
    if (event?.key === 'billBoard') {
      navigation.navigate('WordScreen', {
        data: { uri: event?.url, back: true }
      });
    } else if (event?.iconUrl) {
      navigation.navigate('CommonScreen', { data: event?.iconUrl });
    } else {
      if (event?.name === 'billboard') {
        navigation.navigate('WordScreen', {
          data: { uri: event.link, back: true }
        });
      } else if (event?.name === '성경') {
        navigation.navigate('BibleScreen', {});
      } else if (event?.name === '찬송') {
        navigation.navigate('HymnScreen', {});
      } else if (event?.name === '성경일독') {
        navigation.navigate('ReadingBibleScreen', {});
      } else if (event?.name === 'share') {
      } else {
        navigation.navigate('WordScreen', { data: { uri: event?.url } });
      }
    }
  };

  const { WebView, isNetWork } = useWebview({ uri, onMessage });

  return (
    <>
      {route.name === 'HomeScreen' && Platform.OS === 'android' && (
        <ExitModal
          id={data?.[2]?.data?.data?.[0]?.id}
          link={data?.[2]?.data?.data?.[0]?.link}
          data={data?.[2]?.data?.data?.[0]?.image}
          isOpen={exit}
          onCancel={() => setExit(false)}
          onClose={exitApp}
        />
      )}
      <HomeHeaderLayout />
      {!isNetWork && <Navigation />}
      {WebView}
      <FirstModal
        data={data?.[1]?.data?.data}
        isOpen={isOpen}
        onClose={onClose}
      />

      <FooterLayout />
    </>
  );
}
