import { Avatar, Box, HStack, Heading, Spacer, Text, VStack } from 'native-base';
import { useBaseStyle } from '../../../../hooks';
import BibleFlatList from '../../../section/flatList';

interface Props {
  onPress: (index: number) => void;
}

export default function ChapterSubPage({ onPress }: Props) {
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
    <Box>
      <BibleFlatList datas={data} onPress={onPress} />
    </Box>
  );
}
