import { Box, Button, HStack, Slider, Text, VStack } from 'native-base';
import { useBaseStyle } from '../../../../hooks';

interface Props {}
export default function SettingSidePage({}: Props) {
  const { color } = useBaseStyle();

  return (
    <Box bg={color.white}>
      <VStack h={70} borderBottomColor={color.status} borderBottomWidth={1}>
        <HStack>
          <Box w={'75%'} bg={color.white}>
            <Text fontSize={16} marginTop={3} marginLeft={3} fontWeight={600}>
              시작일
            </Text>
            <Text fontSize={14} marginLeft={3} style={{ color: color.gray8 }}>
              2023년 10월10일
            </Text>
          </Box>

          <Box w={'15%'} height={'100%'} flex={1} justifyContent={'center'} alignSelf={'center'}>
            <Button padding={0} w={20} h={10} bg={color.bible}>
              날짜 선택
            </Button>
          </Box>
        </HStack>
      </VStack>

      <VStack h={70} borderBottomColor={color.status} borderBottomWidth={1}>
        <HStack>
          <Box w={'75%'} bg={color.white}>
            <Text fontSize={16} marginTop={3} marginLeft={3} fontWeight={600}>
              목표일
            </Text>
            <Text fontSize={14} marginLeft={3} style={{ color: color.gray8 }}>
              2023년 10월10일
            </Text>
          </Box>

          <Box w={'15%'} height={'100%'} flex={1} justifyContent={'center'} alignSelf={'center'}>
            <Button padding={0} w={20} h={10} bg={color.bible}>
              날짜 선택
            </Button>
          </Box>
        </HStack>
      </VStack>

      <Box w={'100%'} h={38} bg={color.status}>
        <Text marginTop={2} marginLeft={3} color={color.gray1}>
          읽기 현황
        </Text>
      </Box>

      <VStack h={70} borderBottomColor={color.status} borderBottomWidth={1}>
        <HStack>
          <Box w={'75%'} bg={color.white}>
            <Text fontSize={16} marginTop={3} marginLeft={3} fontWeight={600}>
              시작일
            </Text>
            <Text fontSize={14} marginLeft={3} style={{ color: color.gray8 }}>
              2023년 10월10일
            </Text>
          </Box>

          <Box w={'15%'} height={'100%'} flex={1} justifyContent={'center'} alignSelf={'center'}>
            <Button padding={0} w={20} h={10} bg={color.bible}>
              날짜 선택
            </Button>
          </Box>
        </HStack>
      </VStack>

      <Box w={'100%'} h={38} bg={color.status}>
        <Text marginTop={2} marginLeft={3} color={color.gray1}>
          듣기 현황
        </Text>
      </Box>
    </Box>
  );
}
