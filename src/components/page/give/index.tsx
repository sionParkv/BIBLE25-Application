import useWebview from '../../../hooks/webview/useWebview';

export default function GiveScreen() {
  const uri = `${process.env.WEB_WIEW_BASE_URL}/malsumlist`;

  const { WebView } = useWebview({ uri });

  return <>{WebView}</>;
}
