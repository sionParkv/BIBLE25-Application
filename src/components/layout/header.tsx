import React, { useState } from 'react';
import { Box, Button, HStack, IconButton, Image, StatusBar, Text } from 'native-base';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { color } from '../../utils';
import { DrawerHeaderProps } from '@react-navigation/drawer';
import { useBaseStyle } from '../../hooks/style/useBaseStyle';
import SearchBar from '../section/search';
import Advertisting from '../section/advertising';
import Navigation from '../section/navigation';

interface Props {
  props: DrawerHeaderProps;
}

export default function Header({ props }: Props) {
  const { color } = useBaseStyle();
  const { toggleDrawer, navigate } = props.navigation;
  const { name } = props.route;

  const onToggle = () => {
    toggleDrawer();
  };

  const RouteComponent = () => {
    switch (name) {
      case 'HomeScreen':
        return (
          <Box>
            <SearchBar placeholder="성경종합 검색. 검색어를 입력하세요." buttonName="검색" />
            <Advertisting />
            <Navigation navigate={navigate} />
          </Box>
        );

      default:
        return <></>;
    }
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

      <RouteComponent />
    </>
  );
}
