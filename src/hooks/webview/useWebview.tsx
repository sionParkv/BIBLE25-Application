import { useRef } from 'react';
import WebView, { WebViewMessageEvent } from 'react-native-webview';
import { WebViewProgressEvent } from 'react-native-webview/lib/WebViewTypes';

interface Props {
  uri: string;
  onMessage?: (event?: any) => void;
  onPostMessage?: (event?: any) => any;
}

type returnType = {
  WebView: JSX.Element;
};

export const useWebview = ({
  uri,
  onMessage,
  onPostMessage = () => {
    return '';
  },
}: Props): returnType => {
  let webRef = useRef<WebView>(null);
  const handleSetRef = (_ref: any) => {
    webRef = _ref;
  };

  console.log();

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

  return {
    WebView: (
      <WebView
        webRef={handleSetRef}
        source={{ uri }}
        onMessage={onReadMessage}
        onLoadProgress={onLoadProgress}
        javaScriptEnabled={true}
      />
    ),
  };
};

export default useWebview;
