import { Box, HStack, Text, VStack } from 'native-base';
import WebView from 'react-native-webview';

export default function StudySubPage() {
  const url = `${process.env.WEB_WIEW_BASE_URL}/bible/study`;

  return <WebView source={{ uri: url }} />;
}
