import { Image, ScrollView } from 'native-base';
import SectionHeaderLayout from '../../layout/header/sectionHeader';
export default function ManualScreen() {
  return (
    <>
      <SectionHeaderLayout
        {...{
          name: '사용설명서',
          type: 'drawer',
          darkmode: false,
          advertise: false,
        }}
      />
      <ScrollView>{/* <Image source={require('../../../assets/img/jpg')} /> */}</ScrollView>
    </>
  );
}
