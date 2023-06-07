import { Box, ScrollView, StatusBar } from 'native-base';
import SectionHeaderLayout from '../../layout/header/sectionHeader';
import BibleFlatList from '../../section/flatList';
import { useBaseStyle, useNativeNavigation } from '../../../hooks';
import { useState } from 'react';
import useWebview from '../../../hooks/webview/useWebview';

export default function BibleStudyScreen() {
  const { color } = useBaseStyle();
  const [pageStatus, setPageStatus] = useState({
    uri: `${process.env.WEB_WIEW_BASE_URL}/lab`,
    name: '성경 연구',
  });
  const { navigation, route } = useNativeNavigation();

  const data = [
    '매튜 헨리',
    '벵겔신약',
    '내촌감삼',
    '캐논사복음',
    '랑게',
    '풀핏',
    '에페트신학주해',
    '장별요약',
    '절기예식',
    '미전풍',
    '마이어',
    '신구약 총론',
    '월밍턴 성경연구',
    '그레이스 말씀동산',
    '7단계 성경연구',
  ];

  const onMessage = (event: any) => {
    event?.side && navigation.toggleDrawer();
    /*  setPageStatus({ name: content, uri: url }); */
  };

  const { WebView } = useWebview({ uri: pageStatus.uri, onMessage });

  return (
    <>
      <StatusBar barStyle="light-content" />
      <Box safeAreaTop bg={color.status} />
      {/* <SectionHeaderLayout
        {...{
          name: pageStatus.name,
          type: pageStatus.uri === 'http://192.168.0.107:3000/lab' ? 'drawer' : 'back',
          darkmode: false,
          advertise: false,
        }}
      /> */}
      {WebView}
    </>
  );
}
