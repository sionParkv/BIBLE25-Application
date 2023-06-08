import { useSelector } from 'react-redux';
import useWebview from '../../../../hooks/webview/useWebview';

export default function ContemplationSubPage() {
  const states = useSelector((state: combineType) => state.index) as indexStateType;

  const uri = `${process.env.WEB_WIEW_BASE_URL}/bible/mook?book=${states.BOOK}&jang=${states.JANG}`;

  const { WebView } = useWebview({ uri });

  return <>{WebView}</>;
}
