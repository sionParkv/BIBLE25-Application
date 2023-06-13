import { Avatar, Box, HStack, Heading, Spacer, Text, VStack } from 'native-base';
import { useBaseStyle } from '../../../../hooks';
import BibleFlatList from '../../../section/flatList';
import { BibleStepNames } from '../../../../utils/define';

interface Props {
  onPress: (index: number) => void;
}

export default function ChapterSubPage({ onPress }: Props) {
  return (
    <Box>
      <BibleFlatList datas={BibleStepNames} onPress={onPress} />
    </Box>
  );
}
