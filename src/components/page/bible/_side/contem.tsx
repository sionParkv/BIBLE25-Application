import useWebview from '../../../../hooks/webview/useWebview';

export default function ContemplationSubPage() {
  const uri = `${process.env.WEB_WIEW_BASE_URL}/bible/mook`;

  const { WebView } = useWebview({ uri });

  return <>{WebView}</>;
}
