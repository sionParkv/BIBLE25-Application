import { Box, Button, Checkbox, HStack, Image, Slider, Text, VStack } from 'native-base';
import SectionHeaderLayout from '../../layout/header/sectionHeader';
import { useBaseStyle } from '../../../hooks';
import { navigationData } from '../../../utils/nav';
import { WithLocalSvg } from 'react-native-svg';

export default function SettingScreen() {
  const { color } = useBaseStyle();

  const findSvg = (name: string) => {
    return navigationData.find((data) => data.name === name)?.svg as any;
  };
  return (
    <Box bg={color.white} height={'100%'}>
      <SectionHeaderLayout
        {...{
          name: '성경 기능 설정',
          type: 'back',
          darkmode: false,
          advertise: false,
        }}
      />
      <Box w={'100%'} h={38} bg={color.status}>
        <Text marginTop={2} marginLeft={3} color={color.gray1}>
          일반 설정
        </Text>
      </Box>

      <VStack h={70} borderBottomColor={color.status} borderBottomWidth={1}>
        <HStack>
          <Box w={'50%'} bg={color.white}>
            <Text fontSize={16} margin={3} fontWeight={600}>
              글자 크기
            </Text>
          </Box>

          <Box>
            <Box w={'50%'} bg={color.white} flexDirection={'row'} justifyContent={'space-between'}>
              <Text marginTop={3} fontSize={12} style={{ color: color.gray8 }}>
                작게
              </Text>
              <Text marginTop={3} fontSize={12} style={{ color: color.gray8 }}>
                크게
              </Text>
            </Box>
            <Slider
              w="50%"
              minValue={0}
              maxValue={100}
              bg={color.white}
              accessibilityLabel="set"
              step={10}
              height={'30px'}
            >
              <Slider.Track>
                <Slider.FilledTrack bg={color.bible} />
              </Slider.Track>
              <Slider.Thumb borderWidth="0" bg="transparent" size={5} height={'20px'}>
                <Button size={5} bg={color.white} borderRadius={'full'} borderWidth={1} />
              </Slider.Thumb>
            </Slider>
          </Box>
        </HStack>
      </VStack>

      <VStack h={70} borderBottomColor={color.status} borderBottomWidth={1}>
        <HStack>
          <Box w={'75%'} bg={color.white}>
            <Text fontSize={16} marginTop={3} marginLeft={3} fontWeight={600}>
              글꼴
            </Text>
            <Text fontSize={14} marginLeft={3} style={{ color: color.gray8 }}>
              CarroisGothicSC-Regular
            </Text>
          </Box>

          <Box w={'15%'} height={'100%'} flex={1} justifyContent={'center'} alignSelf={'center'}>
            <Button padding={0} w={20} h={10} bg={color.bible}>
              다른 글꼴
            </Button>
          </Box>
        </HStack>
      </VStack>

      <VStack h={70} borderBottomColor={color.status} borderBottomWidth={1}>
        <HStack>
          <Box w={'86%'} bg={color.white}>
            <Text fontSize={16} marginTop={3} marginLeft={3} fontWeight={600}>
              조명선택
            </Text>
            <Text fontSize={14} marginLeft={3} style={{ color: color.gray8 }}>
              흰바탕에 검은 글자
            </Text>
          </Box>

          <Box w={'14%'} h={'100%'} flex={1} justifyContent={'center'} alignSelf={'baseline'}>
            <Checkbox value="" colorScheme="green">
              {''}
            </Checkbox>
          </Box>
        </HStack>
      </VStack>
      <Box w={'100%'} h={38} bg={color.status}>
        <Text marginTop={2} marginLeft={3} color={color.gray1}>
          개인 설정
        </Text>
      </Box>

      <VStack h={70} borderBottomColor={color.status} borderBottomWidth={1}>
        <HStack>
          <Box w={'15%'} flexDirection={'row'} justifyContent={'center'} alignSelf={'center'}>
            <WithLocalSvg width={22} height={22} asset={findSvg('북마크')} />
          </Box>
          <Box w={'75%'} bg={color.white}>
            <Text fontSize={16} marginTop={3} marginLeft={3} fontWeight={600}>
              북마크 보기
            </Text>
            <Text fontSize={14} marginLeft={3} style={{ color: color.gray8 }}>
              북마크한 설경 페이지 목록 확인
            </Text>
          </Box>
        </HStack>
      </VStack>
      <VStack h={70} borderBottomColor={color.status} borderBottomWidth={1}>
        <HStack>
          <Box w={'15%'} flexDirection={'row'} justifyContent={'center'} alignSelf={'center'}>
            <WithLocalSvg width={22} height={22} asset={findSvg('형광펜')} />
          </Box>
          <Box w={'75%'} bg={color.white}>
            <Text fontSize={16} marginTop={3} marginLeft={3} fontWeight={600}>
              형광펜 보기
            </Text>
            <Text fontSize={14} marginLeft={3} style={{ color: color.gray8 }}>
              형광펜으로 밑줄한 말씀 구절 확인
            </Text>
          </Box>
        </HStack>
      </VStack>
      <VStack h={70} borderBottomColor={color.status} borderBottomWidth={1}>
        <HStack>
          <Box w={'15%'} flexDirection={'row'} justifyContent={'center'} alignSelf={'center'}>
            <WithLocalSvg width={22} height={22} asset={findSvg('즐겨찾기')} />
          </Box>
          <Box w={'75%'} bg={color.white}>
            <Text fontSize={16} marginTop={3} marginLeft={3} fontWeight={600}>
              즐겨찾기 보기
            </Text>
            <Text fontSize={14} marginLeft={3} style={{ color: color.gray8 }}>
              즐겨찾기로 추가한 성경 장/편 확인
            </Text>
          </Box>
        </HStack>
      </VStack>
      <VStack h={70} borderBottomColor={color.status} borderBottomWidth={1}>
        <HStack>
          <Box w={'15%'} flexDirection={'row'} justifyContent={'center'} alignSelf={'center'}>
            <WithLocalSvg width={22} height={22} asset={findSvg('말씀노트')} />
          </Box>
          <Box w={'75%'} bg={color.white}>
            <Text fontSize={16} marginTop={3} marginLeft={3} fontWeight={600}>
              말씀노트 보기
            </Text>
            <Text fontSize={14} marginLeft={3} style={{ color: color.gray8 }}>
              말씀노트 목록 확인
            </Text>
          </Box>
        </HStack>
      </VStack>
    </Box>
  );
}
