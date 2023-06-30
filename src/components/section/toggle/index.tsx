import { useState } from 'react';
import Toggle from 'react-native-toggle-element';
import { useBaseStyle } from '../../../hooks';
import { Box, Text } from 'native-base';

interface Props {
  toggle: boolean;
  onToggle: () => void;
}

export default function ToggleSwitch({ toggle, onToggle }: Props) {
  const { color } = useBaseStyle();

  return (
    <Box marginTop={4}>
      <Toggle
        value={toggle}
        thumbStyle={{
          backgroundColor: toggle ? color.bible : color.gray8,
          width: 20,
          height: 20,
        }}
        leftComponent={<Text color={color.bible}>{toggle ? 'open' : ''}</Text>}
        rightComponent={<Text color={color.gray8}>{!toggle ? 'off' : ''}</Text>}
        onPress={() => onToggle()}
        trackBarStyle={{
          backgroundColor: color.white,
          width: 65,
          height: 30,
        }}
        trackBar={{
          borderActiveColor: color.bible,
          borderInActiveColor: color.gray8,

          width: 90,
          height: 30,
          borderWidth: 2,
        }}
      />
    </Box>
  );
}
