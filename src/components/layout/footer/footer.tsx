import { Box, Center, HStack, Image, Pressable, Text } from 'native-base';
import React, { useState } from 'react';
import { useBaseStyle, useNativeNavigation } from '../../../hooks';
import { Linking } from 'react-native';
import { WithLocalSvg } from 'react-native-svg';
import { defaultStorage } from '../../../utils/mmkv';
import { gFontFamily } from '../../../constant/global';

export default function FooterLayout() {
  const { color } = useBaseStyle();

  const { route, navigation } = useNativeNavigation();

  const { name: routeName } = route;

  const object = [
    {
      name: '홈',
      open_img: require(`../../../assets/img/navbar_m01_on.png`),
      off_img: require(`../../../assets/img/navbar_m01_off.png`),
      route: 'HomeScreen'
    },
    {
      name: '성경',
      open_img: require(`../../../assets/img/navbar_m02_on.png`),
      off_img: require(`../../../assets/img/navbar_m02_off.png`),
      route: 'BibleScreen'
    },
    {
      name: '찬송',
      open_img: require(`../../../assets/img/navbar_m03_on.png`),
      off_img: require(`../../../assets/img/navbar_m03_off.png`),
      route: 'HymnScreen'
    },
    {
      name: '후원상품',
      open_img: require(`../../../assets/img/navbar_m04_on.png`),
      off_img: require(`../../../assets/img/navbar_m04_off.png`),
      url: 'https://kpuri.co.kr'
    },
    {
      name: '후원마트',
      open_img: require(`../../../assets/img/navbar_m05_on.png`),
      off_img: require(`../../../assets/img/navbar_m05_off.png`),
      url: 'https://www.by1004.co.kr'
    }
  ];

  const onNavigate = (route: string | undefined, url: string | undefined) => {
    if (route === 'BibleScreen') {
      defaultStorage.set('bibleRoot', false);
    }

    route && navigation.navigate(route, {});
    url && Linking.openURL(url);
  };

  return (
    <Box
      borderTopColor={color.gray2}
      borderLeftColor={color.gray2}
      borderRightColor={color.gray2}
      borderTopStyle={'solid'}
      borderLeftStyle={'solid'}
      borderRightStyle={'solid'}
      borderTopWidth={1}
      borderLeftWidth={1}
      borderRightWidth={1}
      borderTopRadius={10}
      bg="white"
      width="100%"
      height={75}
      alignSelf="center"
    >
      <HStack justifyContent={'space-around'}>
        {object.map(({ name, open_img, off_img, route, url }) => (
          <Pressable
            key={name}
            style={{ width: `${100 / object.length}%`, marginTop: 10 }}
            onPress={() => onNavigate(route, url)}
          >
            <Center>
              <Image
                width={'38px'}
                height={'38px'}
                source={route === routeName ? open_img : off_img}
                alt={name}
              />
              <Text
                style={{
                  color: route === routeName ? color.bible : color.gray9
                }}
                fontWeight={900}
                fontFamily={'S-CoreDream-6Bold'}
                fontSize={'10px'}
                textAlign={'center'}
              >
                {name}
              </Text>
            </Center>
          </Pressable>
        ))}
      </HStack>
    </Box>
  );
}
