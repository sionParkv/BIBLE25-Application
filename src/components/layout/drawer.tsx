import { DrawerContentComponentProps, DrawerContentScrollView } from '@react-navigation/drawer';
import { Box, Button, FlatList, HStack, IconButton, StatusBar, Text } from 'native-base';
import { useBaseStyle, useNativeNavigation } from '../../hooks';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { TouchableOpacity, Animated } from 'react-native';
import { WithLocalSvg } from 'react-native-svg';
import { navigationData, navigationDataType, upDownIcon } from '../../utils/nav';
import { useEffect, useReducer, useRef, useState } from 'react';

interface Props {
  props: DrawerContentComponentProps;
}

export default function DrawerLayout({ props }: Props) {
  const { color } = useBaseStyle();

  const heightValue = useRef(new Animated.Value(0)).current;
  const [heightAnimation, setHeightAnimation] = useState<any>(null);

  const { closeDrawer, navigate } = props.navigation;

  const onAnimation = (type: 'start' | 'stop') => {
    return Animated.timing(heightValue, {
      toValue: type === 'start' ? 100 : 0,
      duration: 1000,
      useNativeDriver: false,
    });
  };

  const [toggle, onToggle] = useReducer(
    (state: any, name: string) => {
      /*  !state[name] ? onAnimation("start").start() : onAnimation("stop").reset();
      setHeightAnimation(onAnimation()); */
      return { ...state, [name]: !state[name] };
    },
    navigationData.map(({ name }) => ({ [name]: false }))
  );
  useEffect(() => {
    return () => {
      if (heightAnimation) {
        heightAnimation.stop(); // Stop the animation when the component unmounts
      }
    };
  }, []);
  const onClose = () => {
    closeDrawer();
  };

  const onNavigate = (route: string) => {
    navigate('BibleScreen');
  };

  const ListComponent = (): JSX.Element => {
    return (
      <Box pt={['3', '3']}>
        <></>
        {navigationData.map(({ name, svg, sub }) => (
          <Box key={name}>
            <Box
              pl={['0', '4']}
              pr={['3', '5']}
              py="2"
              marginLeft={6}
              flexDirection={'row'}
              justifyContent={'space-between'}
            >
              <TouchableOpacity onPress={() => onNavigate('BibleScreen')}>
                <HStack space={[2, 3]} color={'#000000'} justifyContent={'flex-start'}>
                  <WithLocalSvg width={18} height={18} asset={svg} />
                  <Text fontWeight={'medium'}>{name}</Text>
                </HStack>
              </TouchableOpacity>
              {sub && (
                <TouchableOpacity onPress={() => onToggle(name)}>
                  <WithLocalSvg width={18} height={18} asset={upDownIcon} />
                </TouchableOpacity>
              )}
            </Box>
            {sub &&
              toggle[name] &&
              sub.map(({ name, svg }) => (
                <Animated.View
                  style={[
                    {
                      height: heightValue,
                    },
                  ]}
                >
                  <Box
                    key={name}
                    pl={['6', '4']}
                    pr={['3', '5']}
                    py="2"
                    marginLeft={6}
                    flexDirection={'row'}
                    justifyContent={'space-between'}
                  >
                    <TouchableOpacity>
                      <HStack space={[2, 3]} color={'#000000'} justifyContent={'flex-start'}>
                        <WithLocalSvg width={18} height={18} asset={svg} />
                        <Text fontWeight={'medium'}>{name}</Text>
                      </HStack>
                    </TouchableOpacity>
                  </Box>
                </Animated.View>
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
        <ListComponent />
      </DrawerContentScrollView>
    </>
  );
}
