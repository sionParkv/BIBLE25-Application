import { Box, HStack, Image, Text, VStack } from 'native-base';
import { sectionNavigationData } from '../../../utils/nav';
import { useBaseStyle, useNativeNavigation } from '../../../hooks';
import { TouchableOpacity } from 'react-native-gesture-handler';

interface Props {}
type LayoutType = {
  children: React.ReactNode;
  index: number;
};

const Layout = ({ children, index }: LayoutType) => {
  return (index & 3) !== 3 ? <>{children}</> : <VStack w={'100%'}>{children}</VStack>;
};

export default function Navigation({}: Props) {
  const { color } = useBaseStyle();
  const { navigation } = useNativeNavigation();
  const onPress = () => {
    navigation.navigate('BibleScreen', {});
  };
  return (
    <>
      {sectionNavigationData.map((obj) => (
        <HStack w={'100%'}>
          {obj.map(({ img, name }) => (
            <VStack w={'25%'}>
              <TouchableOpacity>
                <Box bg={color.white} alignItems={'center'}>
                  <Image source={img} size={10} />
                  <Text>{name}</Text>
                </Box>
              </TouchableOpacity>
            </VStack>
          ))}
        </HStack>
      ))}
    </>
  );
}
