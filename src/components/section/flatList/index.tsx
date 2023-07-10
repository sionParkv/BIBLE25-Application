import { Box, HStack, Text, ScrollView } from 'native-base';
import { useBaseStyle } from '../../../hooks';
import { BibleStep } from '../../../utils/define';
import { TouchableOpacity } from 'react-native';

interface Props {
  onPress: (index: number, active: number) => void;
}
export default function BibleFlatList({ onPress }: Props) {
  const { color } = useBaseStyle();

  return (
    <Box paddingBottom={100}>
      <ScrollView>
        {BibleStep.filter((_, index) => index < 10).map((data, index) => {
          return (
            <TouchableOpacity
              key={index * 11}
              onPress={() => onPress(index, 1)}
            >
              <Box
                borderBottomWidth="1"
                borderColor={color.status}
                bg={color.white}
              >
                <HStack space={[2, 3]} justifyContent="space-between">
                  <Text fontSize="16px" paddingLeft={3} py={1} fontWeight="700">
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
