import { useRef, useState } from 'react';
import WebView, { WebViewMessageEvent } from 'react-native-webview';
import { WebViewProgressEvent } from 'react-native-webview/lib/WebViewTypes';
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
  },
}: Props) => {
  let webRef = useRef<WebView>(null);

  const { route } = useNativeNavigation();

  const [currentUrl, setCurrentUrl] = useState<string>('');

  const handleSetRef = (_ref: any) => {
    webRef = _ref;
  };

  const onReadMessage = (e: WebViewMessageEvent) => {
    const event = JSON.parse(e.nativeEvent.data);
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

  return {
    WebView: (
      <WebView
        webRef={handleSetRef}
        source={{ uri }}
        onMessage={onReadMessage}
        onLoadProgress={onLoadProgress}
        // javaScriptEnabled={true}
        onError={handleWebViewError}
        onNavigationStateChange={handleNavigationStateChange}
        scrollEnabled={route.name === 'HomeScreen' ? false : true}
      />
    ),
    currentUrl,
  };
};

export default useWebview;
