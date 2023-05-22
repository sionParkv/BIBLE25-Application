import { DrawerContentComponentProps, DrawerContentScrollView } from '@react-navigation/drawer';
import { Box, Button, FlatList, HStack, IconButton, Text } from 'native-base';
import { useBaseStyle } from '../../hooks';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { TouchableOpacity } from 'react-native';
import { WithLocalSvg } from 'react-native-svg';
/* import { navigationData } from '../../utils/nav';
 */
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
    <DrawerContentScrollView {...props}>
      <Box bgColor={color.bible} height={'81px'} flexDirection={'row'}>
        <IconButton
          bg={color.bible}
          icon={<Icon name="close" color={color.white} size={20} />}
          onPress={onClose}
        />
        <Text
          fontSize={'24px'}
          marginTop={'26px'}
          fontFamily={'S-CoreDream-6Bold'}
          style={{ color: color.white, textAlignVertical: 'top' }}
        >
          바이블 25
        </Text>
      </Box>

      <Box>
        <FlatList
          data={[]}
          renderItem={({ item }) => (
            <Box
              borderBottomWidth="1"
              _dark={{
                borderColor: 'muted.50',
              }}
              borderColor="muted.800"
              pl={['0', '4']}
              pr={['0', '5']}
              py="2"
            >
              <TouchableOpacity>
                {/* <WithLocalSvg width={100} height={100} fill={'#000000'} asset={m_07} /> */}
                <HStack space={[2, 3]} justifyContent="flex-start">
                  {/* <Text>{item.name}</Text> */}
                </HStack>
              </TouchableOpacity>
            </Box>
          )}
          /* keyExtractor={(item) => item.name} */
        />
      </Box>
    </DrawerContentScrollView>
  );
}
