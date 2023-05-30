import { Box, Button, CheckIcon, Menu, Select, Text, VStack } from 'native-base';
import React, { useState } from 'react';
import { useBaseStyle } from '../../../hooks';

export default function ChapterListBtn() {
  const { color } = useBaseStyle();

  const [trigger] = useState(false);
  return (
    <VStack space={6} alignSelf="flex-start">
      <Menu
        w="100"
        shouldOverlapWithTrigger={trigger}
        trigger={(triggerProps) => {
          return (
            <Box marginLeft={0.5} marginTop={1}>
              <Button bg={color.bible} size={4} {...triggerProps}>
                <Text style={{ color: color.white }} fontSize={8}>
                  ▼
                </Text>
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
