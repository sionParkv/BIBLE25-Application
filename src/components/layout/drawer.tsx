import { DrawerContentComponentProps, DrawerContentScrollView } from '@react-navigation/drawer';
import { Box, Button, FlatList, HStack, IconButton, StatusBar, Text } from 'native-base';
import { useBaseStyle } from '../../hooks';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { TouchableOpacity } from 'react-native';
import { WithLocalSvg } from 'react-native-svg';
import { navigationData } from '../../utils/nav';

interface Props {
  props: DrawerContentComponentProps;
}

export default function DrawerLayout({ props }: Props) {
  const { color } = useBaseStyle();
  const { closeDrawer } = props.navigation;

  const onClose = () => {
    closeDrawer();
  };

  return (
    <>
      <StatusBar barStyle="light-content" />
      <Box safeAreaTop bg={color.status} />
      <Box bgColor={color.bible} px="1" py="0" flexDirection={'row'}>
        <IconButton
          bg={color.bible}
          marginTop={'24px'}
          icon={<Icon name="close" color={color.white} size={20} />}
          onPress={onClose}
        />
        <Text
          fontSize={'24px'}
          marginTop={'30px'}
          fontFamily={'S-CoreDream-6Bold'}
          style={{ color: color.white, textAlignVertical: 'top' }}
        >
          바이블25
        </Text>
      </Box>
      <DrawerContentScrollView {...props} contentContainerStyle={{ paddingTop: 0 }}>
        <Box pt={['3', '3']}>
          {navigationData.map(({ name, svg }) => (
            <Box pl={['0', '4']} pr={['3', '5']} py="2" key={name} marginLeft={6}>
              <TouchableOpacity>
                <HStack space={[2, 3]} color={'#000000'} justifyContent="flex-start">
                  <WithLocalSvg width={18} height={18} asset={svg} />
                  <Text fontWeight={'medium'}>{name}</Text>
                </HStack>
              </TouchableOpacity>
            </Box>
          ))}
        </Box>
      </DrawerContentScrollView>
    </>
  );
}
