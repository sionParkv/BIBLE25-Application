import { DrawerContentComponentProps, DrawerContentScrollView } from '@react-navigation/drawer';
import { Box, HStack, IconButton, StatusBar, Text } from 'native-base';
import { useBaseStyle } from '../../../hooks';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { Pressable, Animated } from 'react-native';
import { WithLocalSvg } from 'react-native-svg';
import { navigationData, upDownIcon } from '../../../utils/nav';
import { useEffect, useReducer, useRef, useState } from 'react';
import { TouchableOpacity } from 'react-native-gesture-handler';
interface Props {
  props: DrawerContentComponentProps;
}

export default function DrawerLayout({ props }: Props) {
  const { color } = useBaseStyle();

  const heightValue = useRef(new Animated.Value(0)).current;

  const [heightAnimation, setHeightAnimation] = useState<any>(null);

  const { closeDrawer, navigate } = props.navigation;
  const { routes } = props.state;
  const onAnimation = (type: 'start' | 'stop') => {
    return Animated.timing(heightValue, {
      toValue: type === 'start' ? 30 : 0,
      duration: 500,
      useNativeDriver: false,
    });
  };

  const onClose = () => {
    closeDrawer();
  };

  /*   const onMenuDispatch = (name: string) => {
    const params = name === '성경' ? { name: '창세기 1장' } : { name };

    dispatch(menuSlice.actions.change(params));
  }; */

  const onMenuPress = (route: string, name: string) => {
    /*  onMenuDispatch(name); */

    console.log(route, 'route');

    route !== 'Drow' && navigate(route);
  };

  const [toggle, onToggle] = useReducer(
    (state: any, name: string) => {
      !state[name] ? onAnimation('start').start() : onAnimation('stop').reset();
      /* setHeightAnimation(!state[name] ? onAnimation('start') : onAnimation('stop')); */
      return { ...state, [name]: !state[name] };
    },
    navigationData.map(({ name }) => ({ [name]: false }))
  );

  useEffect(() => {
    return () => {
      if (heightAnimation) {
        heightAnimation.stop();
      }
    };
  }, []);

  const ListComponent = (): JSX.Element => {
    return (
      <Box pt={['3', '3']}>
        {navigationData.map(({ name, svg, sub, route }) => (
          <Box key={name}>
            <Box
              pl={['0', '4']}
              pr={['3', '5']}
              py="2"
              marginLeft={6}
              flexDirection={'row'}
              justifyContent={'space-between'}
            >
              <Pressable onPress={() => onMenuPress(route, name)}>
                <HStack space={[2, 3]} color={'#000000'} justifyContent={'flex-start'}>
                  <WithLocalSvg width={18} height={18} asset={svg} />
                  <Text fontWeight={'medium'}>{name}</Text>
                </HStack>
              </Pressable>
              {sub && (
                <Pressable onPress={() => onToggle(name)}>
                  <WithLocalSvg width={18} height={18} asset={upDownIcon} />
                </Pressable>
              )}
            </Box>
            {sub &&
              toggle[name] &&
              sub.map(({ name: subName, route: subRoute, svg }) => (
                <Box
                  key={subName}
                  pl={['6', '4']}
                  pr={['3', '5']}
                  py="2"
                  marginLeft={6}
                  flexDirection={'row'}
                  justifyContent={'space-between'}
                >
                  <Pressable onPress={() => onMenuPress(subRoute, subName)}>
                    <HStack space={[2, 3]} color={'#000000'} justifyContent={'flex-start'}>
                      <WithLocalSvg width={18} height={18} asset={svg} />
                      <Text fontWeight={'medium'}>{subName}</Text>
                    </HStack>
                  </Pressable>
                </Box>
              ))}
          </Box>
        ))}
      </Box>
    );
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
        <TouchableOpacity onPress={() => onMenuPress('HomeScreen', '')}>
          <Text
            fontSize={'24px'}
            marginTop={'30px'}
            fontFamily={'S-CoreDream-6Bold'}
            style={{ color: color.white, textAlignVertical: 'top' }}
          >
            바이블 25
          </Text>
        </TouchableOpacity>
      </Box>
      <DrawerContentScrollView {...props} contentContainerStyle={{ paddingTop: 0 }}>
        <ListComponent />
      </DrawerContentScrollView>
    </>
  );
}
