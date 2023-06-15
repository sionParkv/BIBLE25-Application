import WebView from 'react-native-webview';
import useWebview from '../../../../hooks/webview/useWebview';
import { useSelector } from 'react-redux';

export default function CoreSubPage() {
  const states = useSelector((state: combineType) => state.index) as indexStateType;

  const uri = `${process.env.WEB_WIEW_BASE_URL}/bible/note?book=${states.BOOK}&jang=${states.JANG}`;

  const { WebView } = useWebview({ uri });

  return <>{WebView}</>;
}
