import { ScrollView } from 'native-base';
import SectionHeaderLayout from '../../layout/header/sectionHeader';
import FastImage from 'react-native-fast-image';

export default function SupportScreen() {
  return (
    <>
      <SectionHeaderLayout
        {...{
          name: '후원',
          type: 'drawer',
          darkmode: false,
          advertise: false
        }}
      />
      <ScrollView>
        <FastImage
          style={{ width: '100%', height: 800 }}
          source={require('../../../assets/img/support.png')}
          resizeMode={FastImage.resizeMode.stretch}
        />
      </ScrollView>
    </>
  );
}
