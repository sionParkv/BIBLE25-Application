import { Box, Button, HStack, IconButton, StatusBar, Text, VStack } from 'native-base';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useBaseStyle, useNativeNavigation } from '../../../hooks';
import { useSelector } from 'react-redux';
import ChapterListBtn from '../../section/chapterListBtn';
import VerseListBtn from '../../section/verseListBtn';
import BibleMenu from '../../section/bibleMenu';
import { useState } from 'react';

interface Props {
  name: string;
  snblist: Array<string>;
}

export default function SectionHeaderLayout({ name, snblist }: Props) {
  const { color } = useBaseStyle();

  const { navigation } = useNativeNavigation();

  const [menuIndex, setMenuIndex] = useState<number>(0);

  const onToggle = () => {
    navigation.toggleDrawer();
  };

  const SnbComponent = () => {
    const width = 100 / snblist.length;

    const onPress = (index: number) => {
      setMenuIndex(index);
    };

    return (
      <HStack alignItems="center">
        {snblist.map((name, index) => (
          <Button
            w={`${width}%`}
            borderRadius={'none'}
            fontWeight={900}
            bg={index === menuIndex ? color.bible : color.white}
            key={name}
            onPress={() => onPress(index)}
          >
            <Text style={{ color: index === menuIndex ? color.white : color.gray1 }}>{name}</Text>
          </Button>
        ))}
      </HStack>
    );
  };

  return (
    <>
      <StatusBar barStyle="light-content" />
      <Box safeAreaTop bg={color.status} />
      <HStack bg="white" px="2" py="1" justifyContent="space-between" alignItems="center" w="100%">
        <VStack>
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
          <HStack alignItems="center">
            <VerseListBtn />
            <BibleMenu />
          </HStack>
        </VStack>
      </HStack>
      <SnbComponent />
    </>
  );
}
