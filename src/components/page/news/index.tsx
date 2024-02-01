import useWebview from '../../../hooks/webview/useWebview';
import FooterLayout from '../../layout/footer/footer';
import BackHeaderLayout from '../../layout/header/backHeader';

export default function NewsScreen() {
  const { WebView, isNetWork } = useWebview({
    uri: 'https://www.kdknews.com'
  });

  return (
    <>
      <BackHeaderLayout title="기독교 뉴스" />
      {WebView}
      <FooterLayout />
    </>
  );
}
