import { Box, Button, HStack, HamburgerIcon, IconButton, Menu, Text } from 'native-base';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useBaseStyle } from '../../../../hooks';
import { useSelector } from 'react-redux';
import { Pressable } from 'react-native';
import ChapterListBtn from '../../../section/chapterListBtn';
interface Props {
  toggleDrawer: () => void;
  goBack: () => void;
}

export default function SectionHeader({ toggleDrawer, goBack }: Props) {
  const { color } = useBaseStyle();

  const menu = useSelector((state) => state);

  const { name, option } = menu as menuStateType;

  const onToggle = () => {
    toggleDrawer();
  };

  return (
    <>
      <HStack bg="white" px="2" py="1" justifyContent="space-between" alignItems="center" w="100%">
        <HStack alignItems="center">
          <IconButton
            borderRadius="full"
            size={'25px'}
            bg={color.bible}
            icon={<Icon name="menu" color="white" size={16} />}
            onPress={onToggle}
          />
          <Text fontSize="18" marginLeft={2} fontFamily={'S-CoreDream-6Bold'}>
            {name}
            <ChapterListBtn />
          </Text>
        </HStack>
        <HStack borderBottomStyle={'solid'}></HStack>
      </HStack>
    </>
  );
}
