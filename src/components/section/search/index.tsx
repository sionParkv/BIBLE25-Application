import { Box, Button, HStack } from 'native-base';
import { useBaseStyle, useNativeNavigation } from '../../../hooks';
import { Dispatch, SetStateAction, useEffect, useState } from 'react';
import { ImageBackground, Text, View } from 'react-native';
import { TextInput, TouchableOpacity } from 'react-native';

interface Props {
  placeholder: string;
  buttonName: string;
  onPress: (data: string, setInputValue: Dispatch<SetStateAction<string>>) => void;
}

export default function SearchBar({ placeholder, buttonName, onPress }: Props) {
  const { color } = useBaseStyle();
  const [inputValue, setInputValue] = useState('');

  return (

    <HStack
      // minH={'62'}
      borderStyle={'solid'}
      borderWidth={'2'}
      borderColor={color.bible}
      borderRadius={17}
      // borderColor={''}
      style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
    >

      <TextInput
        placeholder={placeholder}
        // borderStyle={'solid'}
        // borderWidth={'1'}
        // borderColor={color.status}
        // bg={color.white}
        style={{ width: '85%', borderWidth: 0, fontSize: 16, color: 'black', paddingLeft: 15 }}
        // borderWidth={0}
        // w="85%"
        value={inputValue}
        // size={13}
        onChangeText={(pre) => setInputValue(pre)}
        onSubmitEditing={() => onPress(inputValue, setInputValue)}
      />
      <TouchableOpacity
        style={{ width: '10%', display: 'flex', alignItems: 'center', justifyContent: 'center', marginRight: 10 }}
        // w="13%"
        // // borderRadius={'none'}
        // fontWeight={900}
        // bg={'#fff'}
        onPress={() => onPress(inputValue, setInputValue)}
      >
        <Text style={{ color: color.bible/* '#9D9C9C' */, fontWeight: '700', fontSize: 17 }}>
          {buttonName}
        </Text>
      </TouchableOpacity>

    </HStack>
  );
}
