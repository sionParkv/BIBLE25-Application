import { Box, HStack, Text, FlatList } from 'native-base';
import { useBaseStyle } from '../../../hooks';
import { TouchableOpacity } from 'react-native-gesture-handler';

interface Props {
  datas: string[];
  onPress: (index: number) => void;
}

export default function BibleFlatList({ datas, onPress }: Props) {
  const { color } = useBaseStyle();

  return (
    <FlatList
      data={datas}
      renderItem={({ item, index }) => (
        <TouchableOpacity onPress={() => onPress(index + 1)}>
          <Box
            borderBottomWidth="1"
            _dark={{
              borderColor: 'muted.50',
            }}
            borderColor={color.status}
            bg={color.white}
            pl={['0', '4']}
            pr={['0', '5']}
            py="2"
          >
            <HStack space={[2, 3]} justifyContent="space-between">
              <Text fontSize="14px" marginLeft={2} fontWeight={600}>
                {item}
              </Text>
            </HStack>
          </Box>
        </TouchableOpacity>
      )}
      keyExtractor={(item) => item}
    />
  );
}
