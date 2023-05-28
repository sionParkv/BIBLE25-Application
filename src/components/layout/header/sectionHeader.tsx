import { Box, Button, HStack, IconButton, StatusBar, Text, VStack } from 'native-base';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useBaseStyle, useNativeNavigation } from '../../../hooks';
import ChapterListBtn from '../../section/chapterListBtn';
import VerseListBtn from '../../section/verseListBtn';
import BibleMenu from '../../section/bibleMenu';
import Advertisting from '../../section/advertising';
import SearchBar from '../../section/search';

interface Props {
  name: string;
  list: string[];
  index: number;
  bibleMenu?: menuStateType;
  onPress: (index: number) => void;
}

export default function SectionHeaderLayout({
  name,
  list,
  index: mIndex,
  bibleMenu,
  onPress,
}: Props) {
  const { color } = useBaseStyle();

  const { navigation } = useNativeNavigation();

  const onToggle = () => {
    navigation.toggleDrawer();
  };

  const SnbComponent = () => {
    const width = 100 / list.length;

    return (
      <HStack alignItems="center">
        {list.map((name, index) => (
          <Button
            w={`${width}%`}
            borderRadius={'none'}
            fontWeight={900}
            bg={index === mIndex ? color.bible : color.white}
            key={name}
            onPress={() => onPress(index)}
          >
            <Text style={{ color: index === mIndex ? color.white : color.gray1 }}>{name}</Text>
          </Button>
        ))}
      </HStack>
    );
  };

  return (
    <>
      <StatusBar barStyle="light-content" />
      <Box safeAreaTop bg={color.status} />
      <HStack
        bg="white"
        px="2"
        py="1"
        justifyContent="space-between"
        alignItems="center"
        w="100%"
        borderBottomColor={color.status}
        borderBottomWidth={1}
        borderBottomStyle={bibleMenu?.option.search ? 'solid' : 'none'}
      >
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
            </Text>
            {bibleMenu && <ChapterListBtn />}
          </HStack>

          {bibleMenu && (
            <HStack alignItems="center">
              <VerseListBtn />
              <BibleMenu />
            </HStack>
          )}
        </VStack>
      </HStack>
      {bibleMenu?.option.search && (
        <SearchBar placeholder={'검색어를 입력하세요'} buttonName={'검색'} />
      )}
      <SnbComponent />
      <Advertisting />
    </>
  );
}
