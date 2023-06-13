import WebView from 'react-native-webview';
import FooterLayout from '../../layout/footer/footer';
import SectionHeaderLayout from '../../layout/header/sectionHeader';
import useWebview from '../../../hooks/webview/useWebview';
import { useBaseStyle, useNativeNavigation } from '../../../hooks';
import { Box, StatusBar } from 'native-base';

export default function HymnScreen() {
  const uri = `${process.env.WEB_WIEW_BASE_URL}/hymn/list`;

  const { color } = useBaseStyle();

  const { navigation } = useNativeNavigation();

  const onMessage = (event: any) => {
    const { side } = event;

    side && navigation.toggleDrawer();
  };

  const { WebView } = useWebview({ uri, onMessage });

  return (
    <>
      <StatusBar barStyle="light-content" />
      <Box safeAreaTop bg={color.status} />
      {WebView}
      <FooterLayout />
    </>
  );
}
