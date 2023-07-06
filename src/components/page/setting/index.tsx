import {
  Box,
  Button,
  Checkbox,
  HStack,
  Slider,
  Text,
  VStack,
  useDisclose,
  ScrollView
} from 'native-base';
import { useBaseStyle, useNativeNavigation } from '../../../hooks';
import { navigationData } from '../../../utils/nav';
import { WithLocalSvg } from 'react-native-svg';
import { useDispatch, useSelector } from 'react-redux';
import { fontSlice } from '../../../provider/redux/slice';
import { TouchableOpacity } from 'react-native-gesture-handler';
import FontSelectModal from '../../modal/font';
import FooterLayout from '../../layout/footer/footer';
import BackHeaderLayout from '../../layout/header/backHeader';
import { useEffect, useState } from 'react';
import { defaultStorage } from '../../../utils/mmkv';
import { useIsFocused } from '@react-navigation/native';
import { preload } from 'swr';

export default function SettingScreen() {
  const { color } = useBaseStyle();
  const dispatch = useDispatch();

  const { isOpen, onOpen, onClose } = useDisclose();

  const { navigation } = useNativeNavigation();

  const isFocused = useIsFocused();

  const [fontStyle, setFontStyle] = useState<fontStateType>({
    name: 'S-CoreDream-6Bold',
    fontName: 'S-CoreDream-6Bold',
    size: 16,
    backgroundColor: 'white',
    fontColor: 'black'
  });
  const mmkv = defaultStorage.getString('fontStyle');

  useEffect(() => {
    if (mmkv) {
      setFontStyle(JSON.parse(mmkv));
    }
  }, [isFocused, mmkv]);

  const setCheckBoxData = (value: any) => {
    let backgroundColor = 'white';
    let fontColor = 'black';

    if (!value) {
      backgroundColor = 'black';
      fontColor = 'white';
    }

    dispatch(fontSlice.actions.changeColor({ backgroundColor, fontColor }));
  };

  const findSvg = (name: string) => {
    return navigationData.find((data) => data.name === name)?.svg as any;
  };

  const handleChangeFontSize = (v: number) => {
    setFontStyle((pre) => ({ ...pre, size: v }));
  };

  const handleChangeFontSizePlus = (v: number) => {
    console.log(v);
    setFontStyle((pre) => ({ ...pre, size: v }));
    HandlePressEnd();
  };

  const handleChangeFontSizeMinus = (v: number) => {
    setFontStyle((pre) => ({ ...pre, size: v }));
    HandlePressEnd();
  };

  const HandlePressEnd = () => {
    defaultStorage.set(
      'fontStyle',
      JSON.stringify({ ...fontStyle, size: fontStyle.size })
    );
  };

  return (
    <>
      <FontSelectModal isOpen={isOpen} onClose={onClose} />
      <BackHeaderLayout title={'성경 환경 설정'} />
      <ScrollView>
        <Box bg={color.white} h={'100%'}>
          <Box w={'100%'} h={38} bg={color.status}>
            <Text marginTop={2} marginLeft={3} color={color.gray1}>
              일반 설정
            </Text>
          </Box>
          <VStack h={90} borderBottomColor={color.status} borderBottomWidth={1}>
            <HStack>
              <Box w={'50%'} bg={color.white}>
                <Text fontSize={16} ml={3} mt={3} fontWeight={600}>
                  글자 크기
                </Text>
                <Text
                  fontSize={fontStyle.size}
                  fontFamily={fontStyle.fontName}
                  marginLeft={5}
                  fontWeight={600}
                >
                  성경(Bible)
                </Text>
              </Box>

              <Box>
                <Box
                  w={'50%'}
                  bg={color.white}
                  flexDirection={'row'}
                  justifyContent={'space-between'}
                >
                  <TouchableOpacity
                    onPress={() =>
                      handleChangeFontSizeMinus(fontStyle?.size - 1)
                    }
                  >
                    <Text
                      marginTop={3}
                      fontSize={16}
                      style={{ color: color.gray8 }}
                    >
                      작게
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() =>
                      handleChangeFontSizePlus(fontStyle?.size + 1)
                    }
                  >
                    <Text
                      marginTop={3}
                      fontSize={16}
                      style={{ color: color.gray8 }}
                    >
                      크게
                    </Text>
                  </TouchableOpacity>
                </Box>
                <Slider
                  w="50%"
                  minValue={16}
                  maxValue={30}
                  bg={color.white}
                  accessibilityLabel="set"
                  step={1}
                  height={'30px'}
                  value={fontStyle?.size}
                >
                  <Slider.Track>
                    <Slider.FilledTrack bg={color.bible} />
                  </Slider.Track>
                  <Slider.Thumb
                    borderWidth="0"
                    bg="transparent"
                    size={5}
                    height={'20px'}
                  >
                    {/* <Button
                      size={5}
                      bg={color.white}
                      borderRadius={'full'}
                      borderWidth={1}
                    /> */}
                  </Slider.Thumb>
                </Slider>
              </Box>
            </HStack>
          </VStack>
          <VStack h={70} borderBottomColor={color.status} borderBottomWidth={1}>
            <HStack>
              <Box w={'75%'} bg={color.white}>
                <Text
                  fontSize={16}
                  marginTop={3}
                  marginLeft={3}
                  fontWeight={600}
                >
                  글꼴
                </Text>
                <Text
                  fontSize={14}
                  marginLeft={5}
                  style={{ color: color.gray8 }}
                >
                  {fontStyle.name}
                </Text>
              </Box>

              <Box
                w={'15%'}
                height={'100%'}
                flex={1}
                justifyContent={'center'}
                alignSelf={'center'}
              >
                <Button
                  padding={0}
                  w={20}
                  h={10}
                  bg={color.bible}
                  onPress={onOpen}
                >
                  다른 글꼴
                </Button>
              </Box>
            </HStack>
          </VStack>
          <VStack h={70} borderBottomColor={color.status} borderBottomWidth={1}>
            <HStack>
              <Box w={'86%'} bg={color.white}>
                <Text
                  fontSize={16}
                  marginTop={3}
                  marginLeft={3}
                  fontWeight={600}
                >
                  조명선택
                </Text>
                <Text
                  fontSize={14}
                  marginLeft={5}
                  style={{ color: color.gray8 }}
                >
                  흰바탕에 검은 글자
                </Text>
              </Box>

              <Box
                w={'14%'}
                h={'100%'}
                flex={1}
                justifyContent={'center'}
                alignSelf={'baseline'}
              >
                <Checkbox
                  onChange={setCheckBoxData}
                  value="true"
                  colorScheme="info"
                  defaultIsChecked
                >
                  {'   '}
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
            <TouchableOpacity
              onPress={() =>
                navigation.navigate('MenuListScreen', { name: '북마크' })
              }
            >
              <HStack>
                <Box
                  w={'15%'}
                  flexDirection={'row'}
                  justifyContent={'center'}
                  alignSelf={'center'}
                >
                  <WithLocalSvg
                    width={22}
                    height={22}
                    asset={findSvg('말씀노트')}
                  />
                </Box>

                <Box w={'75%'} bg={color.white}>
                  <Text
                    fontSize={16}
                    marginTop={3}
                    marginLeft={3}
                    fontWeight={600}
                  >
                    북마크 보기
                  </Text>
                  <Text
                    fontSize={14}
                    marginLeft={3}
                    style={{ color: color.gray8 }}
                  >
                    북마크한 설경 페이지 목록 확인
                  </Text>
                </Box>
              </HStack>
            </TouchableOpacity>
          </VStack>
          <VStack h={70} borderBottomColor={color.status} borderBottomWidth={1}>
            <TouchableOpacity
              onPress={() =>
                navigation.navigate('MenuListScreen', { name: '형광펜' })
              }
            >
              <HStack>
                <Box
                  w={'15%'}
                  flexDirection={'row'}
                  justifyContent={'center'}
                  alignSelf={'center'}
                >
                  <WithLocalSvg
                    width={22}
                    height={22}
                    asset={findSvg('형광펜')}
                  />
                </Box>
                <Box w={'75%'} bg={color.white}>
                  <Text
                    fontSize={16}
                    marginTop={3}
                    marginLeft={3}
                    fontWeight={600}
                  >
                    형광펜 보기
                  </Text>
                  <Text
                    fontSize={14}
                    marginLeft={3}
                    style={{ color: color.gray8 }}
                  >
                    형광펜으로 밑줄한 말씀 구절 확인
                  </Text>
                </Box>
              </HStack>
            </TouchableOpacity>
          </VStack>
          <VStack h={70} borderBottomColor={color.status} borderBottomWidth={1}>
            <TouchableOpacity
              onPress={() =>
                navigation.navigate('MenuListScreen', { name: '즐겨찾기' })
              }
            >
              <HStack>
                <Box
                  w={'15%'}
                  flexDirection={'row'}
                  justifyContent={'center'}
                  alignSelf={'center'}
                >
                  <WithLocalSvg
                    width={22}
                    height={22}
                    asset={findSvg('즐겨찾기')}
                  />
                </Box>
                <Box w={'75%'} bg={color.white}>
                  <Text
                    fontSize={16}
                    marginTop={3}
                    marginLeft={3}
                    fontWeight={600}
                  >
                    즐겨찾기 보기
                  </Text>
                  <Text
                    fontSize={14}
                    marginLeft={3}
                    style={{ color: color.gray8 }}
                  >
                    즐겨찾기로 추가한 성경 장/편 확인
                  </Text>
                </Box>
              </HStack>
            </TouchableOpacity>
          </VStack>
          <VStack h={70} borderBottomColor={color.status} borderBottomWidth={1}>
            <TouchableOpacity
              onPress={() =>
                navigation.navigate('MenuListScreen', { name: '말씀노트' })
              }
            >
              <HStack>
                <Box
                  w={'15%'}
                  flexDirection={'row'}
                  justifyContent={'center'}
                  alignSelf={'center'}
                >
                  <WithLocalSvg
                    width={22}
                    height={22}
                    asset={findSvg('말씀노트')}
                  />
                </Box>
                <Box w={'75%'} bg={color.white}>
                  <Text
                    fontSize={16}
                    marginTop={3}
                    marginLeft={3}
                    fontWeight={600}
                  >
                    말씀노트 보기
                  </Text>
                  <Text
                    fontSize={14}
                    marginLeft={3}
                    style={{ color: color.gray8 }}
                  >
                    말씀노트 목록 확인
                  </Text>
                </Box>
              </HStack>
            </TouchableOpacity>
          </VStack>
          <VStack h={70} borderBottomColor={color.status} borderBottomWidth={1}>
            <TouchableOpacity
              onPress={() =>
                navigation.navigate('ManualScreen', { name: '말씀노트' })
              }
            >
              <HStack>
                <Box
                  w={'15%'}
                  flexDirection={'row'}
                  justifyContent={'center'}
                  alignSelf={'center'}
                >
                  <WithLocalSvg
                    width={22}
                    height={22}
                    asset={findSvg('사용설명서')}
                  />
                </Box>
                <Box w={'75%'} bg={color.white}>
                  <Text
                    fontSize={16}
                    marginTop={3}
                    marginLeft={3}
                    fontWeight={600}
                  >
                    사용자 설명서
                  </Text>
                  <Text
                    fontSize={14}
                    marginLeft={3}
                    style={{ color: color.gray8 }}
                  >
                    사용 방법과 기능을 소개합니다.
                  </Text>
                </Box>
              </HStack>
            </TouchableOpacity>
          </VStack>
        </Box>
      </ScrollView>

      <FooterLayout />
    </>
  );
}
