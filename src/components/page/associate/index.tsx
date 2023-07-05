import { ScrollView } from 'native-base';
import SectionHeaderLayout from '../../layout/header/sectionHeader';
import FastImage from 'react-native-fast-image';
import { Dimensions } from 'react-native';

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
          style={{ width: Dimensions.get('window').width, height: 8000 }}
          source={require('../../../assets/img/support_2.jpeg')}
          resizeMode={FastImage.resizeMode.stretch}
        />
      </ScrollView>
    </>
  );
}
