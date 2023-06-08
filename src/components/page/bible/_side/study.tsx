import { Box, HStack, Text, VStack } from 'native-base';
import WebView from 'react-native-webview';
import useWebview from '../../../../hooks/webview/useWebview';
import { useSelector } from 'react-redux';

export default function StudySubPage() {
  const states = useSelector((state: combineType) => state.index) as indexStateType;

  const uri = `${process.env.WEB_WIEW_BASE_URL}/bible/study?book=${states.BOOK}&jang=${states.JANG}`;

  const { WebView } = useWebview({ uri });

  return <>{WebView}</>;
}
