import { Box, Button, Menu, Text, VStack } from 'native-base';
import React, { useState } from 'react';
import { useBaseStyle, useNativeNavigation } from '../../../hooks';

export default function VerseListBtn() {
  const { color } = useBaseStyle();

  const { navigation } = useNativeNavigation();

  const onNavigate = () => {
    navigation.navigate('TranslateScreen', {});
  };

  return (
    <VStack space={6} alignSelf="flex-start" w="60%">
      <Box marginLeft={8} marginTop={0.5}>
        <Button
          bg={color.status}
          size={0}
          w={'65px'}
          h={4}
          onPress={onNavigate}
        >
          <Text fontSize={10}>개역개정</Text>
        </Button>
      </Box>
    </VStack>
  );
}
