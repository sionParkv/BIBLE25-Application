import { useEffect, useRef, useState } from 'react';
import { AppState, Share } from 'react-native';
import WebView, { WebViewMessageEvent } from 'react-native-webview';

import NetInfo from '@react-native-community/netinfo';
import { ScrollView } from 'native-base';
import { WebViewProgressEvent } from 'react-native-webview/lib/WebViewTypes';
import { defaultStorage } from '../../utils/mmkv';
import useNativeNavigation from '../navigate/useNativeNavigation';

interface Props {
  uri: string;
  onMessage?: (event?: any) => void;
  onPostMessage?: (event?: any) => any;
}

export const useWebview = ({
  uri,
  onMessage,
  onPostMessage = () => {
    return '';
  }
}: Props) => {
  let webRef = useRef<WebView>(null);

  const { route } = useNativeNavigation();

  const [currentUrl, setCurrentUrl] = useState<string>('');

  const [isNetWork, setIsNetWork] = useState<boolean>(true);

  const handleSetRef = (_ref: any) => {
    webRef = _ref;
  };

  const checkNetworkStatus = async () => {
    const netInfo = await NetInfo.fetch();
    setIsNetWork(netInfo.isConnected ?? true);
  };

  const onShare = ({
    title,
    message,
    url
  }: {
    title: string;
    message: string;
    url: string;
  }) => {
    Share.share({
      // title,
      message
      // url
    });
  };

  const onReadMessage = (e: WebViewMessageEvent) => {
    const event = JSON.parse(e.nativeEvent.data);

    if (event.name === 'share') {
      onShare({
        title: '바이블25\r\n',
        message: event?.content + '\r\n' + event?.url,
        url: event?.url
      });
    }

    if (event) {
      onMessage && onMessage(event);
    }
  };

  const onLoadProgress = (e: WebViewProgressEvent) => {
    if (e.nativeEvent.progress === 1) {
      if (webRef.current) {
        webRef.current?.goBack();
        webRef.current.postMessage(onPostMessage(e));
      }
    }
  };
  const handleWebViewError = (syntheticEvent: any) => {
    const { nativeEvent } = syntheticEvent;
    console.error('WebView error:', nativeEvent);
  };

  const handleNavigationStateChange = (navState: any) => {
    const { url } = navState;
    setCurrentUrl(url);
  };

  useEffect(() => {
    checkNetworkStatus();

    return () => {};
  }, []);

  const latlon = defaultStorage.getString('latlon')?.split('|');
  const lat = latlon?.[0] ? latlon?.[0] : 0;
  const lon = latlon?.[1] ? latlon?.[1] : 0;

  const realUrl = uri.includes('?')
    ? uri + '&lat=' + lat + '&lon=' + lon
    : uri + '?lat=' + lat + '&lon=' + lon;

  console.log(realUrl, 'realUrl :::');

  const [injectedJavaScript, setInjectedJavaScript] = useState<string>('');

  useEffect(() => {
    const appState = AppState.currentState;
    const appActive = defaultStorage.getBoolean('appActive');

    if (appState === 'active' && appActive === true) {
      const script = `
            (function() {
                window.localStorage.removeItem('autoPlay');
                window.localStorage.removeItem('random');
            })();
            `;
      setInjectedJavaScript(script);
    }
    defaultStorage.set('appActive', false);
  }, []);

  return {
    WebView: (
      <>
        {isNetWork ? (
          <WebView
            webRef={handleSetRef}
            source={{
              uri: realUrl
            }}
            onMessage={onReadMessage}
            onLoadProgress={onLoadProgress}
            javaScriptEnabled={true}
            injectedJavaScript={injectedJavaScript}
            onError={handleWebViewError}
            onNavigationStateChange={handleNavigationStateChange}
            mediaPlaybackRequiresUserAction={false}
            allowsInlineMediaPlayback={true}
            /*   scrollEnabled={route.name === 'HomeScreen' ? false : true} */
          />
        ) : (
          <ScrollView />
        )}
      </>
    ),
    currentUrl,
    isNetWork
  };
};

export default useWebview;
