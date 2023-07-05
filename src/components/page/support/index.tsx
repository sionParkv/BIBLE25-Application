import { ScrollView } from 'native-base';
import SectionHeaderLayout from '../../layout/header/sectionHeader';
import FastImage from 'react-native-fast-image';
import { Dimensions } from 'react-native';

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
          style={{ width: Dimensions.get('window').width, height: 800 }}
          source={require('../../../assets/img/support.png')}
          resizeMode={FastImage.resizeMode.stretch}
        />
      </ScrollView>
    </>
  );
}
