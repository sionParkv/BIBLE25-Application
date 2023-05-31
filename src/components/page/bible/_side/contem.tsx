import WebView from 'react-native-webview';

export default function ContemplationSubPage() {
  const url = `${process.env.WEB_WIEW_BASE_URL}/bible/contemplation`;

  return <WebView source={{ uri: url }} />;
}
