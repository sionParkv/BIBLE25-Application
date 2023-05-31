import WebView from 'react-native-webview';

export default function QaSubPage() {
  const url = `${process.env.WEB_WIEW_BASE_URL}/bible/qa`;

  return <WebView source={{ uri: url }} />;
}
