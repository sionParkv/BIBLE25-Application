import { Box, Button, Flex, HStack, Text, VStack } from 'native-base';
import { useBaseStyle, useNativeNavigation } from '../../../../hooks';
import { TouchableOpacity } from 'react-native-gesture-handler';
import { BibleStep } from '../../../../utils/define';
import dayjs from 'dayjs';

type WordsNotePageType = {
  data: any[];
};

export const WordsNotePage = ({ data }: WordsNotePageType) => {
  const { color } = useBaseStyle();
  const { navigation, route } = useNativeNavigation();

  const onNavigate = () => {
    navigation.navigate('MenuDetailScreen', {});
  };

  return (
    <>
      {data.map(({ title, book, jang, is_time }) => (
        <VStack minH={'100px'} borderBottomColor={color.status} borderBottomWidth={1} key={title}>
          <HStack padding={1}>
            <TouchableOpacity style={{ width: '85%' }} onPress={() => onNavigate()}>
              <Box>
                <Flex>
                  <Text fontSize={'16px'} margin={1} fontWeight={600}>
                    {BibleStep[book - 1].name} {jang}장
                  </Text>
                  <Text fontSize={'16px'} margin={1} fontWeight={200} color={'#464646'}>
                    {title}
                  </Text>
                  <Text fontSize={'12px'} margin={1} color={'#BCBCBC'}>
                    {dayjs(is_time).format('YYYY-MM-DD')}
                  </Text>
                </Flex>
              </Box>
            </TouchableOpacity>

            <Button bg={'#F68B87'} w={'39px'} h={'26px'} padding={0} marginTop={2}>
              <Text fontSize={'14px'} color={color.white}>
                삭제
              </Text>
            </Button>
          </HStack>
        </VStack>
      ))}
    </>
  );
};
