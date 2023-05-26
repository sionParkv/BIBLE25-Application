import { Box, ScrollView } from 'native-base';
import { useNativeNavigation } from '../../../hooks';
import FooterLayout from '../../layout/footer/footer';
import SectionHeader from '../../layout/header/sectionHeader';

export default function BibleScreen() {
  const { navigation } = useNativeNavigation();

  return (
    <>
      <SectionHeader
        name={'창세기 1장'}
        snblist={['성경', '스터디', '핵심', '묵상', 'QA', '포토']}
      />
      <ScrollView></ScrollView>
      <FooterLayout />
    </>
  );
}
