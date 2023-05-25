import { Button, HStack, IconButton, Text, VStack } from 'native-base';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useBaseStyle } from '../../../../hooks';
import { useSelector } from 'react-redux';
import { Pressable } from 'react-native';
import ChapterListBtn from '../../../section/chapterListBtn';
import VerseListBtn from '../../../section/verseListBtn';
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
          </HStack>
        </VStack>
      </HStack>
      <HStack alignItems="center">
        <Button w="25%" borderRadius={'none'} fontWeight={900} bg={color.bible}>
          성경
        </Button>
        <Button w="25%" borderRadius={'none'} fontWeight={900} bg={color.bible}>
          스터디
        </Button>
        <Button w="25%" borderRadius={'none'} fontWeight={900} bg={color.bible}>
          핵심
        </Button>
        <Button w="25%" borderRadius={'none'} fontWeight={900} bg={color.bible}>
          묵상
        </Button>
        <Button w="25%" borderRadius={'none'} fontWeight={900} bg={color.bible}>
          QA
        </Button>
        <Button w="25%" borderRadius={'none'} fontWeight={900} bg={color.bible}>
          포토
        </Button>
      </HStack>
    </>
  );
}
