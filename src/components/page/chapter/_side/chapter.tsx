import { Avatar, Box, FlatList, HStack, Heading, Spacer, Text, VStack } from 'native-base';
import { useBaseStyle } from '../../../../hooks';

export default function ChapterSubPage() {
  const { color } = useBaseStyle();

  const data = [
    '창세기',
    '출애굽기',
    '레위기',
    '민수기',
    '신명기',
    '여호수아',
    '사사기',
    '롯기',
    '사무엘상',
    '사무엘하',
    '열왕기상',
    '열왕기하',
    '역대상',
    '역대하',
    '에스라',
  ];

  return (
    <FlatList
      data={data}
      renderItem={({ item }) => (
        <Box
          borderBottomWidth="1"
          _dark={{
            borderColor: 'muted.50',
          }}
          borderColor={color.status}
          pl={['0', '4']}
          pr={['0', '5']}
          py="2"
        >
          <HStack space={[2, 3]} justifyContent="space-between">
            <Text fontSize="14px" fontWeight={600}>
              {item}
            </Text>
          </HStack>
        </Box>
      )}
      keyExtractor={(item) => item}
    />
  );
}
