import { HStack, Text, VStack } from 'native-base';
import WebView from 'react-native-webview';

export default function StudySubPage() {
  return (
    <VStack>
      <WebView source={{ uri: `${process.env.WEB_WIEW_BASE_URL}/bible/study` ?? '' }} />
    </VStack>
  );
}
