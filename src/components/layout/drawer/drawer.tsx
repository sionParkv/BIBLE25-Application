import {
  DrawerContentComponentProps,
  DrawerContentScrollView
} from '@react-navigation/drawer';
import { Box, HStack, IconButton, StatusBar, Text } from 'native-base';
import { Linking, Pressable, TouchableOpacity } from 'react-native';
import { useBaseStyle, useNativeNavigation } from '../../../hooks';
import { navigationData, upDownIcon } from '../../../utils/nav';

import { useState } from 'react';
import { WithLocalSvg } from 'react-native-svg';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { gFontTitle } from '../../../constant/global';

interface Props {
  props: DrawerContentComponentProps;
}
export default function DrawerLayout({ props }: Props) {
  const { color } = useBaseStyle();

  const { closeDrawer, navigate } = props.navigation;

  const onClose = () => {
    closeDrawer();
  };

  const onMenuPress = (route: string) => {
    navigate(route);
  };

  return (
    <>
      <StatusBar barStyle="light-content" />
      <Box safeAreaTop bg={color.status} />

      <Box bgColor={color.bible} px="1" py="0" flexDirection={'row'}>
        <IconButton
          bg={color.bible}
          marginTop={'14px'}
          marginBottom={'10px'}
          icon={<Icon name="close" color={color.white} size={20} />}
          onPress={onClose}
        />
        <TouchableOpacity onPress={() => onMenuPress('HomeScreen')}>
          <Text
            fontSize="24"
            marginTop={'18px'}
            marginBottom={'12px'}
            fontFamily={gFontTitle}
            style={{ color: color.white, textAlignVertical: 'top' }}
          >
            바이블 25
          </Text>
        </TouchableOpacity>
      </Box>
      <DrawerContentScrollView
        {...props}
        contentContainerStyle={{ paddingTop: 0 }}
      >
        <ListComponent navigationData={navigationData} navigate={navigate} />
      </DrawerContentScrollView>
    </>
  );
}

const ListComponent = ({ navigationData, navigate }: any): JSX.Element => {
  const [active, setActive] = useState(false);
  const { navigation, route } = useNativeNavigation();

  const onPressCommunity = (url: string) => {
    navigation.navigate('WordScreen', {
      data: { uri: 'https://cafe.naver.com/loveandsalvation', back: true }
    });
    // const data = await baseAxios.get(url, {});
    // Linking.openURL(data.data.data.link);
  };

  const onMenuPress = (route: string, name: string, sub?: string) => {
    console.log(name, '::name');
    if (name === '개선사항') {
      Linking.openURL(route);
      return;
    }

    if (
      name === '북마크' ||
      name === '형광펜' ||
      name === '즐겨찾기' ||
      name === '말씀노트'
    ) {
      navigate(route, { name });
    } else if (name === '수정요청 (오류, 개선)') {
      // onPressCommunity(sub ?? '');
      navigate(route);
    } else if (sub) {
      navigate(route, { data: sub });
    } else {
      navigate(route);
    }
  };

  return (
    <Box pt={['3', '3']}>
      {navigationData.map(
        ({ name, svg, sub, route, type }: typeof navigationData) => (
          <Box key={name} paddingTop={1}>
            <Pressable
              onPress={() => {
                sub ? setActive((pre) => !pre) : onMenuPress(route, name, type);
              }}
            >
              <Box
                pl={['0', '4']}
                pr={['3', '5']}
                py="2"
                marginLeft={6}
                flexDirection={'row'}
                justifyContent={'space-between'}
              >
                <HStack
                  space={[2, 3]}
                  color={'#000000'}
                  justifyContent={'flex-start'}
                  alignItems={'center'}
                >
                  <WithLocalSvg width={18} height={18} asset={svg} />
                  <Text fontWeight={'medium'} fontSize={18}>
                    {name}
                  </Text>
                </HStack>
                {sub && (
                  <WithLocalSvg width={18} height={18} asset={upDownIcon} />
                )}
              </Box>
            </Pressable>
            {sub?.map(({ name: subName, route: subRoute, svg, sub }: any) => (
              <Box
                key={subName}
                pl={['6', '4']}
                pr={['3', '5']}
                py="2"
                marginLeft={6}
                flexDirection={'row'}
                justifyContent={'space-between'}
                display={active ? 'flex' : 'none'}
              >
                <Pressable onPress={() => onMenuPress(subRoute, subName, sub)}>
                  <HStack
                    space={[2, 3]}
                    color={'#000000'}
                    justifyContent={'flex-start'}
                    alignItems={'center'}
                  >
                    <WithLocalSvg width={18} height={18} asset={svg} />

                    <Text fontWeight={'medium'} fontSize={16}>
                      {subName}
                    </Text>
                  </HStack>
                </Pressable>
              </Box>
            ))}
          </Box>
        )
      )}
    </Box>
  );
};
