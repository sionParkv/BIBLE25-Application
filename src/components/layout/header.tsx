import React, { useState } from 'react';
import { Box, Button, HStack, IconButton, Image, StatusBar, Text } from 'native-base';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { color } from '../../utils';
import { DrawerHeaderProps, useDrawerProgress } from '@react-navigation/drawer';
import Animated from 'react-native-reanimated';
import { useBaseStyle } from '../../hooks/style/useBaseStyle';

interface Props {
  props: DrawerHeaderProps;
}

export default function Header({ props }: Props) {
  const [pageState, setPageState] = useState();
  const { color } = useBaseStyle();
  const { toggleDrawer } = props.navigation;

  const onToggle = () => {
    toggleDrawer();
  };

  return (
    <>
      <StatusBar barStyle="light-content" />
      <Box safeAreaTop bg={color.status} />
      <HStack bg="white" px="2" py="1" justifyContent="space-between" alignItems="center" w="100%">
        <HStack alignItems="center">
          <IconButton
            borderRadius="full"
            bg={color.bible}
            icon={<Icon name="menu" color="white" size={15} />}
            onPress={onToggle}
          />
          <Text
            fontSize="24"
            marginLeft={2}
            fontFamily={'S-CoreDream-6Bold'}
            style={{ color: color.bible }}
          >
            바이블 25
          </Text>
        </HStack>
        <HStack borderBottomStyle={'solid'}>
          <Button bg={'none'} variant={'unstyled'} height={'auto'}>
            <Image size={6} source={require('../../assets/img/mart_icon.png')} alt="1" />
            <Text fontSize="10" textAlign={'center'}>
              마트
            </Text>
          </Button>
          <Button bg={'none'} variant={'unstyled'} height={'auto'}>
            <Image size={6} source={require('../../assets/img/love_icon.png')} alt="2" />
            <Text fontSize="10" textAlign={'center'}>
              후원
            </Text>
          </Button>
          <Button bg={'none'} variant={'unstyled'} height={'auto'}>
            <Image size={6} source={require('../../assets/img/like_icon.png')} alt="3" />
            <Text fontSize="10" textAlign={'center'}>
              추천
            </Text>
          </Button>
        </HStack>
      </HStack>
    </>
  );
}
