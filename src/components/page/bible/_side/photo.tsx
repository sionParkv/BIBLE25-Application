import { Image, Text, VStack } from 'native-base';
import { TouchableOpacity } from 'react-native-gesture-handler';
import { useNativeNavigation } from '../../../../hooks';
import WebView from 'react-native-webview';

export default function PhotoSubPage() {
  const { navigation } = useNativeNavigation();

  const img =
    'https://img.freepik.com/free-vector/realistic-galaxy-background_52683-12122.jpg?w=826&t=st=1685276498~exp=1685277098~hmac=76101553e624a27e1c513e19f4ffbb542a88ba3932cfc798146d66ec5bb0e722';

  const onPress = () => {
    navigation.navigate('PhotoDetailScreen', { name: '지구의 아름다운 모습', img });
  };

  return (
    <VStack alignItems={'center'} textAlign={'left'}>
      {/*       <WebView source={{ uri: `${process.env.WEB_WIEW_BASE_URL}/bible/study` ?? '' }} />
       */}
      <Text fontWeight={700} fontSize={20} margin={3}>
        포토
      </Text>
      <Text marginLeft={3}>지구의 아름다운 모습</Text>
      <TouchableOpacity onPress={onPress}>
        <Image src={img} alt="photo" resizeMode="stretch" size={'2xl'} />
      </TouchableOpacity>
    </VStack>
  );
}
