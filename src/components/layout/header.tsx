import React from 'react';
import {
  Box,
  Button,
  HStack,
  IconButton,
  Image,
  StatusBar,
  Text,
} from 'native-base';
import Icon from 'react-native-vector-icons/MaterialIcons';
import {color} from '../../utils';
export default function Header() {
  return (
    <>
      <StatusBar barStyle="light-content" />
      <Box safeAreaTop bg={color.bible} />
      <HStack
        bg="white"
        px="2"
        py="1"
        justifyContent="space-between"
        alignItems="center"
        w="100%">
        <HStack alignItems="center">
          <IconButton
            borderRadius="full"
            bg={color.bible}
            icon={<Icon name="menu" color="white" />}
          />
          <Text
            fontSize="24"
            marginLeft={2}
            fontWeight="bold"
            style={{color: color.bible}}>
            바이블 25
          </Text>
        </HStack>
        <HStack>
          <Button bg={'none'} variant={'unstyled'} height={'auto'}>
            <Image
              size={6}
              source={require('../../asset/img/mart_icon.png')}
              alt="1"
            />
            <Text fontSize="10" textAlign={'center'}>
              마트
            </Text>
          </Button>
          <Button bg={'none'} variant={'unstyled'} height={'auto'}>
            <Image
              size={6}
              source={require('../../asset/img/love_icon.png')}
              alt="2"
            />
            <Text fontSize="10" textAlign={'center'}>
              후원
            </Text>
          </Button>
          <Button bg={'none'} variant={'unstyled'} height={'auto'}>
            <Image
              size={6}
              source={require('../../asset/img/like_icon.png')}
              alt="3"
            />
            <Text fontSize="10" textAlign={'center'}>
              추천
            </Text>
          </Button>
        </HStack>
      </HStack>
    </>
  );
}
