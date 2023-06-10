import { useNativeNavigation } from '../../../hooks';
import useWebview from '../../../hooks/webview/useWebview';

export default function WordScreen() {
  const uri = `${process.env.WEB_WIEW_BASE_URL}/malsumlist`;

  const { navigation } = useNativeNavigation();

  const onMessage = (event: any) => {
    const { side } = event;

    side && navigation.toggleDrawer();
  };

  const { WebView } = useWebview({ uri, onMessage });

  return <>{WebView}</>;
}
