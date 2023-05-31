import { Box, Button, Menu, Text, VStack } from 'native-base';
import React, { useState } from 'react';
import { useBaseStyle } from '../../../hooks';

export default function VerseListBtn() {
  const { color } = useBaseStyle();

  const [trigger] = useState(false);
  return (
    <VStack space={6} alignSelf="flex-start" w="60%">
      <Menu
        w="100"
        shouldOverlapWithTrigger={trigger}
        trigger={(triggerProps) => {
          return (
            <Box marginLeft={8} marginTop={0.5}>
              <Button bg={color.status} size={0} w={'65px'} h={4} {...triggerProps}>
                <Text fontSize={10}>개혁개정 ▼</Text>
              </Button>
            </Box>
          );
        }}
      >
        <Menu.Item>Arial</Menu.Item>
        <Menu.Item>Nunito Sans</Menu.Item>
        <Menu.Item>Roboto</Menu.Item>
      </Menu>
    </VStack>
  );
}
