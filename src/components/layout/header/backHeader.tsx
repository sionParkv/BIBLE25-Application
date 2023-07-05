import { Box, HStack, StatusBar, VStack, Text, Flex } from 'native-base';
import { useBaseStyle, useNativeNavigation } from '../../../hooks';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { memo, useState } from 'react';

interface Props {
  title: string;
}
export default function BackHeaderLayout({ title }: Props) {
  const { color } = useBaseStyle();
  const { navigation } = useNativeNavigation();

  const onGoBack = () => {
    navigation.goBack();
  };

  return (
    <>
      <StatusBar barStyle="light-content" />
      <Box safeAreaTop bg={color.status} />
      <VStack
        borderBottomWidth={'1'}
        borderBottomColor={color.status}
        bg={color.white}
      >
        <HStack
          alignItems="center"
          height={'60px'}
          justifyContent="space-evenly"
          borderBottomColor={color.status}
          borderBottomWidth={'1'}
        >
          <Flex w={'100%'} flexDirection={'row'}>
            <Icon
              name="arrow-back-ios"
              color="black"
              size={16}
              style={{ padding: 10 }}
              onPress={onGoBack}
            />
            {/* <IconButton
              icon={<Icon name="arrow-back-ios" color="black" size={16} />}
              onPress={onGoBack}
            /> */}

            <Text
              fontSize="24"
              marginLeft={2}
              style={{ color: color.black }}
              fontFamily={'S-CoreDream-6Bold'}
            >
              {title}
            </Text>
          </Flex>
        </HStack>
      </VStack>
    </>
  );
}
