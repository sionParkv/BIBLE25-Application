import WebView from 'react-native-webview';
import FooterLayout from '../../layout/footer/footer';
import SectionHeaderLayout from '../../layout/header/sectionHeader';

export default function HymnScreen() {
  return (
    <>
      <SectionHeaderLayout
        {...{
          name: '찬송가',
          type: 'drawer',
          darkmode: false,
          advertise: false,
        }}
      />
      <WebView source={{ uri: `${process.env.DEV_WIEW_BASE_URL}/hymn/list` ?? '' }} />
      <FooterLayout />
    </>
  );
}
