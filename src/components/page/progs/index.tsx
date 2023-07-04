import { Box, HStack, Progress, VStack, Text } from 'native-base';
import FooterLayout from '../../layout/footer/footer';
import SectionHeaderLayout from '../../layout/header/sectionHeader';
import { useBaseStyle } from '../../../hooks';

export default function ProgressScreen() {
  const { color } = useBaseStyle();

  return (
    <>
      <SectionHeaderLayout
        {...{
          name: '진도현황',
          type: 'back',
          darkmode: false,
          list: ['전체현황', '읽기현황', '듣기현황'],
          index: 0,
          onPress(index) {}
        }}
      />
      <Box bg={color.white} height={'80%'}>
        <VStack
          h={'90px'}
          borderBottomColor={color.status}
          borderBottomWidth={1}
        >
          <HStack>
            <Box w={'75%'} bg={color.white}>
              <Text fontSize={16} marginTop={3} marginLeft={3} fontWeight={600}>
                경과일수 3/100
              </Text>
              <Progress
                _filledTrack={{
                  bg: color.bible
                }}
                w={'60%'}
                value={3}
                marginTop={3}
                marginLeft={3}
              />

              <Text fontSize={14} marginLeft={3} style={{ color: color.bible }}>
                3
              </Text>
            </Box>

            <Box
              w={'15%'}
              height={'100%'}
              flex={1}
              justifyContent={'center'}
              alignSelf={'center'}
            >
              <Text fontSize={20} marginLeft={3} style={{ color: color.black }}>
                0%
              </Text>
            </Box>
          </HStack>
        </VStack>
        <VStack
          h={'90px'}
          borderBottomColor={color.status}
          borderBottomWidth={1}
        >
          <HStack>
            <Box w={'75%'} bg={color.white}>
              <Text fontSize={16} marginTop={3} marginLeft={3} fontWeight={600}>
                구약성경 3/100
              </Text>
              <Progress
                _filledTrack={{
                  bg: color.bible
                }}
                w={'60%'}
                value={3}
                marginTop={3}
                marginLeft={3}
              />

              <Text fontSize={14} marginLeft={3} style={{ color: color.bible }}>
                3
              </Text>
            </Box>

            <Box
              w={'15%'}
              height={'100%'}
              flex={1}
              justifyContent={'center'}
              alignSelf={'center'}
            >
              <Text fontSize={20} marginLeft={3} style={{ color: color.black }}>
                0%
              </Text>
            </Box>
          </HStack>
        </VStack>
        <VStack
          h={'90px'}
          borderBottomColor={color.status}
          borderBottomWidth={1}
        >
          <HStack>
            <Box w={'75%'} bg={color.white}>
              <Text fontSize={16} marginTop={3} marginLeft={3} fontWeight={600}>
                신약성경 3/100
              </Text>
              <Progress
                _filledTrack={{
                  bg: color.bible
                }}
                w={'60%'}
                value={3}
                marginTop={3}
                marginLeft={3}
              />

              <Text fontSize={14} marginLeft={3} style={{ color: color.bible }}>
                3
              </Text>
            </Box>

            <Box
              w={'15%'}
              height={'100%'}
              flex={1}
              justifyContent={'center'}
              alignSelf={'center'}
            >
              <Text fontSize={20} marginLeft={3} style={{ color: color.black }}>
                0%
              </Text>
            </Box>
          </HStack>
        </VStack>
      </Box>
      <FooterLayout />
    </>
  );
}
