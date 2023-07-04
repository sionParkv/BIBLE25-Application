import { ScrollView } from 'native-base';
import SectionHeaderLayout from '../../layout/header/sectionHeader';
import FastImage from 'react-native-fast-image';

export default function AssociateScreen() {
  return (
    <>
      <SectionHeaderLayout
        {...{
          name: '제휴',
          type: 'drawer',
          darkmode: false,
          advertise: false
        }}
      />
      <ScrollView>
        <FastImage
          style={{ width: '100%', height: 8000 }}
          source={require('../../../assets/img/support_2.jpeg')}
          resizeMode={FastImage.resizeMode.stretch}
        />
      </ScrollView>
    </>
  );
}
