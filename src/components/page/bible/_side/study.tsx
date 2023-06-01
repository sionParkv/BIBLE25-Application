import { Box, HStack, Text, VStack } from 'native-base';
import WebView from 'react-native-webview';
import useWebview from '../../../../hooks/webview/useWebview';

export default function StudySubPage() {
  const uri = `${process.env.WEB_WIEW_BASE_URL}/bible/study`;
  const { WebView } = useWebview({ uri });

  return <>{WebView}</>;
}
