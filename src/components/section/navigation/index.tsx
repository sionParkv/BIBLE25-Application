import { Box, HStack, Image, Text, VStack } from 'native-base';
import { sectionNavigationData } from '../../../utils/nav';
import { useBaseStyle, useNativeNavigation } from '../../../hooks';
import { TouchableOpacity } from 'react-native-gesture-handler';

interface Props {}
type LayoutType = {
  children: React.ReactNode;
  index: number;
};

export default function Navigation({}: Props) {
  const { color } = useBaseStyle();
  const { navigation } = useNativeNavigation();
  const onPress = (rotue: string) => {
    navigation.navigate(rotue, {});
  };

  return (
    <>
      {sectionNavigationData.map((obj, index) => (
        <HStack w={'100%'} key={index}>
          {obj.map(({ img, name, route }) => (
            <VStack w={'25%'} key={name}>
              <TouchableOpacity onPress={() => onPress(route)}>
                <Box
                  bg={color.white}
                  alignItems={'center'}
                  borderBottomWidth={1}
                  borderBottomStyle={'solid'}
                  borderBottomColor={color.status}
                  paddingTop={3}
                  paddingBottom={3}
                >
                  <Image source={img} size={10} alt={'nav'} />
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
