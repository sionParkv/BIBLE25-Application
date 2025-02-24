import { unlink } from '@react-native-seoul/kakao-login';
import {
  DrawerContentComponentProps,
  DrawerContentScrollView
} from '@react-navigation/drawer';
import ReactNativeIdfaAaid from '@sparkfabrik/react-native-idfa-aaid';
import axios from 'axios';
import { Box, HStack, IconButton, StatusBar, Text } from 'native-base';
import React, { useState } from 'react';
import {
  Linking,
  NativeModules,
  Platform,
  Pressable,
  TouchableOpacity
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { gFontTitle } from '../../../constant/global';
import { useBaseStyle, useNativeNavigation } from '../../../hooks';
import { navigationData, upDownIcon } from '../../../utils/nav';
import Svg from '../../Svg';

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
          <TouchableOpacity onPress={() => onMenuPress('DrawerScreens')}>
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
      data: {
        uri: 'https://cafe.naver.com/loveandsalvation',
        back: true
      }
    });
    // const data = await baseAxios.get(url, {});
    // Linking.openURL(data.data.data.link);
  };

  const onMenuPress = (route: string, name: string, sub?: string) => {
    if (name === '로그아웃') {
      (async () => {
        try {
          let adid: { id: string | null; isAdTrackingLimited: boolean } = {
            id: '',
            isAdTrackingLimited: false
          };
          if (Platform.OS === 'android') {
            adid = await ReactNativeIdfaAaid.getAdvertisingInfo();
          } else if (Platform.OS === 'ios') {
            const { IDFAModule } = NativeModules;
            try {
              const idfa = await IDFAModule.getIDFA();
              adid.id = idfa;
            } catch (error) {
              adid = await ReactNativeIdfaAaid.getAdvertisingInfo();
              if (!adid) {
                adid =
                    await ReactNativeIdfaAaid.getAdvertisingInfoAndCheckAuthorization(
                        true
                    );
              }
            }
          }
          adid = await ReactNativeIdfaAaid.getAdvertisingInfo();
          await axios.delete(
              `https://bible25backend.givemeprice.co.kr/login/deleteid`,
              {
                params: { adid: adid.id }
              }
          );
        } catch (error) {
          console.log(error);
        }
      })();
      unlink();
      navigation.replace(route);
      return;
    }
    if (
        name === '개선사항' ||
        name === '개인정보처리방침' ||
        name === '이용약관'
    ) {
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
    } else if (name === '문의요청') {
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
                        <Svg Svg={svg} />
                        <Text fontWeight={'medium'} fontSize={18}>
                          {name}
                        </Text>
                      </HStack>
                      {sub && <Svg Svg={upDownIcon} />}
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
                            <Svg Svg={svg} />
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