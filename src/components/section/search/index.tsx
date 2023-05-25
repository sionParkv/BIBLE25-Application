import { Box, Button, HStack, Input } from 'native-base';
import { useBaseStyle } from '../../../hooks';
import { Text } from 'react-native-svg';

interface Props {
  placeholder: string;
  buttonName: string;
}

export default function SearchBar({ placeholder, buttonName }: Props) {
  const { color } = useBaseStyle();

  return (
    <HStack minH={'42'}>
      <Input
        placeholder={placeholder}
        borderStyle={'solid'}
        borderWidth={'1'}
        borderColor={color.status}
        bg={color.white}
        w="85%"
        size={13}
      />
      <Button w="15%" borderRadius={'none'} fontWeight={900} bg={color.bible}>
        {buttonName}
      </Button>
    </HStack>
  );
}
