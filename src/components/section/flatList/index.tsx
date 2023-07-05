import { Box, HStack, Text, ScrollView } from 'native-base';
import { useBaseStyle } from '../../../hooks';
import { TouchableOpacity } from 'react-native-gesture-handler';
import { BibleStep } from '../../../utils/define';

interface Props {
  onPress: (index: number, active: number) => void;
}
export default function BibleFlatList({ onPress }: Props) {
  const { color } = useBaseStyle();

  return (
    <Box paddingBottom={100}>
      <ScrollView>
        {BibleStep.map((data, index) => {
          return (
            <TouchableOpacity
              key={index * 11}
              onPress={() => onPress(index, 1)}
            >
              <Box
                borderBottomWidth="1"
                _dark={{
                  borderColor: 'muted.50'
                }}
                borderColor={color.status}
                bg={color.white}
                pl={['0', '4']}
                pr={['0', '5']}
                py="2"
              >
                <HStack space={[2, 3]} justifyContent="space-between">
                  <Text fontSize="16px" paddingLeft={3} py={1} fontWeight='700'>
                    {data.name}
                  </Text>
                </HStack>
              </Box>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </Box>
  );
}
