import { Box, ScrollView, StatusBar } from 'native-base';
import SectionHeaderLayout from '../../layout/header/sectionHeader';
import BibleFlatList from '../../section/flatList';
import { useBaseStyle, useNativeNavigation } from '../../../hooks';
import { useEffect, useState } from 'react';
import useWebview from '../../../hooks/webview/useWebview';
import { useIsFocused } from '@react-navigation/native';

export default function BibleStudyScreen() {
  const { color } = useBaseStyle();

  const [uri, setUri] = useState<string>('');

  const isFocused = useIsFocused();

  const { navigation } = useNativeNavigation();

  useEffect(() => {
    isFocused ? setUri(`${process.env.WEB_WIEW_BASE_URL}/lab`) : setUri('');
  }, [isFocused]);

  const onMessage = (event: any) => {
    event?.side && navigation.toggleDrawer();
    /*  setPageStatus({ name: content, uri: url }); */
  };

  const { WebView } = useWebview({ uri, onMessage });

  return (
    <>
      <StatusBar barStyle="light-content" />
      <Box safeAreaTop bg={color.status} />

      {WebView}
    </>
  );
}
