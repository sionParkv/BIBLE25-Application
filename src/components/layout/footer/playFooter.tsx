import { Box, HStack } from 'native-base';
import { useBaseStyle } from '../../../hooks';

export default function PlayFooterLayout() {
  const { color } = useBaseStyle();

  return (
    <Box
      borderTopColor={color.gray2}
      borderLeftColor={color.gray2}
      borderRightColor={color.gray2}
      borderTopStyle={'solid'}
      borderLeftStyle={'solid'}
      borderRightStyle={'solid'}
      borderTopWidth={1}
      borderLeftWidth={1}
      borderRightWidth={1}
      borderTopRadius={10}
      bg="white"
      width="100%"
      height={65}
      alignSelf="center"
    >
      <HStack justifyContent={'space-around'}></HStack>
    </Box>
  );
}
