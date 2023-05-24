import { Box, Image } from 'native-base';
import { Dimensions } from 'react-native';

export default function Advertisting() {
  // 해당 파트는 Api로 대체
  const windowWidth = Dimensions.get('window').width;

  return (
    <Box alignItems="center">
      <Image
        w={windowWidth}
        h={windowWidth / 5}
        resizeMode="stretch"
        alt="advertising"
        source={require('../../../assets/img/banner01.jpg')}
      />
    </Box>
  );
}
