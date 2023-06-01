import WebView from 'react-native-webview';
import useWebview from '../../../../hooks/webview/useWebview';

export default function CoreSubPage() {
  const uri = `${process.env.WEB_WIEW_BASE_URL}/bible/qa`;

  const { WebView } = useWebview({ uri });

  return <>{WebView}</>;
}
