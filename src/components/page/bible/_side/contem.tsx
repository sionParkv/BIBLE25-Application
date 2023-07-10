import { useSelector } from 'react-redux';
import useWebview from '../../../../hooks/webview/useWebview';
import { Linking } from 'react-native';

export default function ContemplationSubPage() {
  const states = useSelector(
    (state: combineType) => state.index
  ) as indexStateType;

  const uri = `${process.env.WEB_WIEW_BASE_URL}/bible/mook?book=${states.BOOK}&jang=${states.JANG}`;

  const onMessage = (event: any) => {
    const { link, name } = event;

    !!name && name === '광고' && Linking.openURL(link);
  };

  const { WebView } = useWebview({ uri, onMessage });

  return <>{WebView}</>;
}
