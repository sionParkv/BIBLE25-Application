import { Box, Button, HStack, Input } from 'native-base';
import { useBaseStyle, useNativeNavigation } from '../../../hooks';
import { Dispatch, SetStateAction, useEffect, useState } from 'react';

interface Props {
  placeholder: string;
  buttonName: string;
  onPress: (data: string, setInputValue: Dispatch<SetStateAction<string>>) => void;
}

export default function SearchBar({ placeholder, buttonName, onPress }: Props) {
  const { color } = useBaseStyle();
  const [inputValue, setInputValue] = useState('');

  return (
    <HStack minH={'42'}>
      <Input
        placeholder={placeholder}
        borderStyle={'solid'}
        borderWidth={'1'}
        borderColor={color.status}
        bg={color.white}
        w="85%"
        value={inputValue}
        size={13}
        onChangeText={(pre) => setInputValue(pre)}
      />
      <Button
        w="15%"
        borderRadius={'none'}
        fontWeight={900}
        bg={color.bible}
        onPress={() => onPress(inputValue, setInputValue)}
      >
        {buttonName}
      </Button>
    </HStack>
  );
}
