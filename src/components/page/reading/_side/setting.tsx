import { Box, Button, HStack, Text, VStack, Actionsheet, useDisclose } from 'native-base';
import { useBaseStyle, useNativeNavigation } from '../../../../hooks';
import Calender from '../../../section/calendar';

import dayjs from 'dayjs';
import { useEffect, useState } from 'react';
import { Animated, ScrollView, View } from 'react-native';
import { Toast } from 'react-native-toast-message/lib/src/Toast';
import { bibleSetting, fetchSql } from '../../../../utils';
import { defaultStorage } from '../../../../utils/mmkv';

interface Props {
  readState: any;
  onTrigger: () => void;
}

export default function SettingSidePage({ readState, onTrigger }: Props) {
  const { color } = useBaseStyle();
  const [open, setOpen] = useState<number>(0);
  const { navigation } = useNativeNavigation();
  const mmkv = defaultStorage.getString('calender');

  // 바텀시트 상태 관리
  const { isOpen, onOpen, onClose } = useDisclose();

  // ! 시작, 끝 날짜 분리
  const [calendarState, setCalenderState] = useState<{
    start: string;
    end: string;
  }>({
    start: dayjs(new Date()).format('YYYY년MM월DD일'),
    end: dayjs(new Date()).format('YYYY년MM월DD일')
  });

  const convertDate = (type: 'start' | 'end') => {
    const result: { [key: string]: string } = calendarState;

    return dayjs(
        result[type].replace('년', '-').replace('월', '-').replace('일', '')
    );
  };

  const s1Day = () => {
    const result = dayjs(convertDate('end')).diff(convertDate('start'), 'day');

    if (result >= 0) {
      return result;
    } else {
      return 0;
    }
  };

  const s2Day = () => {
    const nowDate = dayjs(new Date());
    // 날짜 편차 === number
    const result = dayjs(nowDate).diff(convertDate('start'), 'day');

    if (result >= 0) {
      return result;
    } else {
      return 0;
    }
  };

  const lapseDif = () => {
    const result = (s2Day() / s1Day()) * 100;

    return result ? result?.toFixed(1) : 0;
  };

  const sturdyDif = () => {
    const result = (readState?.length / 1189) * 100;

    return result ? result?.toFixed(1) : 0;
  };

  const onDateChange = (date: string) => {
    if (open === 1) {
      const afterChecked = dayjs(date).isAfter(
          convertDate('end').format('YYYY-MM-DD')
      );

      if (afterChecked) {
        Toast.show({
          type: 'error',
          text1: '날짜를 확인해주세요'
        });
        return;
      }

      setCalenderState((pre) => ({
        ...pre,
        start: dayjs(date).format('YYYY년MM월DD일')
      }));
      if (mmkv) {
        const { end } = JSON.parse(mmkv);
        const result = Object.assign({
          start: new Date(date),
          ...(end && { end })
        });

        defaultStorage.set('calender', JSON.stringify(result));
      } else {
        const result = Object.assign({
          start: new Date(date)
        });
        defaultStorage.set('calender', JSON.stringify(result));
      }
    } else {
      const beforeChecked = dayjs(date).isBefore(
          dayjs(new Date()).format('YYYY-MM-DD')
      );

      if (beforeChecked) {
        Toast.show({
          type: 'error',
          text1: '날짜를 확인해주세요'
        });
        return;
      }

      setCalenderState((pre) => ({
        ...pre,
        end: dayjs(date).format('YYYY년MM월DD일')
      }));

      if (mmkv) {
        const { start } = JSON.parse(mmkv);

        const result = Object.assign({
          ...(start && { start }),
          end: new Date(date)
        });

        defaultStorage.set('calender', JSON.stringify(result));
      } else {
        const result = Object.assign({
          end: new Date(date)
        });
        defaultStorage.set('calender', JSON.stringify(result));
      }
    }
  };

  useEffect(() => {
    if (mmkv) {
      const result = JSON.parse(mmkv);

      setCalenderState({
        start: dayjs(result.start ?? new Date()).format('YYYY년MM월DD일'),
        end: dayjs(result.end ?? new Date()).format('YYYY년MM월DD일')
      });
    }
  }, []);

  const onNavigate = () => {
    navigation.navigate('ProgressScreen', {
      parcent: s2Day(),
      total: s1Day()
    });
  };

  const onReset = () => {
    const deleteSql = `DELETE FROM reading_table`;
    fetchSql(bibleSetting, deleteSql, []).then(() => {
      onTrigger();
      setCalenderState({
        start: dayjs(new Date()).format('YYYY년MM월DD일'),
        end: dayjs(new Date()).format('YYYY년MM월DD일')
      });
      defaultStorage.delete('calender');
    });
  };

  const handleSelectBibleCategory = (category: string) => {
    // 여기서 선택된 카테고리를 처리
    console.log("선택된 카테고리:", category);
    onClose();
    // 추가적인 처리 로직 구현
  };

  return (
      <>
        <ScrollView style={{ backgroundColor: color.white }}>
          <Calender isOpen={open} onClose={setOpen} onChange={onDateChange} />
          <Box bg={color.white}>
            {/* 읽기 현황 섹션 */}
            <Box w="100%" h={38} bg="#F0F0F0" justifyContent="center">
              {/*<Text fontSize={16} marginLeft={4} fontWeight={600}>*/}
              {/*  읽기 현황*/}
              {/*</Text>*/}
            </Box>
            {/* 진도 보기 버튼이 있는 행 */}
            <HStack
                h={70}
                alignItems="center"
                justifyContent="space-between"
                px={4}
                borderBottomColor="#F0F0F0"
                borderBottomWidth={1}
            >
              <Text fontSize={16} fontWeight={600}>읽기 현황</Text>
              <Button
                  w={120}
                  h={45}
                  bg="#37C4B9"
                  borderRadius="md"
                  _pressed={{
                    bg: "#2BA89E"
                  }}
                  onPress={onNavigate}
              >
                <Text color={color.white} fontWeight={500}>진도 보기</Text>
              </Button>
            </HStack>
            <Box w="100%" h={38} bg="#F0F0F0" justifyContent="center">
            </Box>

            {/* 시작일 섹션 */}
            <HStack
                h={70}
                alignItems="center"
                justifyContent="space-between"
                px={4}
                borderBottomColor="#F0F0F0"
                borderBottomWidth={1}
            >
              <VStack>
                <Text fontSize={16} fontWeight={600}>시작일</Text>
                <Text fontSize={14} color="#777777" mt={1}>
                  {calendarState.start}
                </Text>
              </VStack>
              <Button
                  w={120}
                  h={45}
                  bg="#37C4B9"
                  borderRadius="md"
                  _pressed={{
                    bg: "#2BA89E"
                  }}
                  onPress={() => setOpen(1)}
              >
                <Text color={color.white} fontWeight={500}>시작일 선택</Text>
              </Button>
            </HStack>

            {/* 목표일 섹션 */}
            <HStack
                h={70}
                alignItems="center"
                justifyContent="space-between"
                px={4}
                borderBottomColor="#F0F0F0"
                borderBottomWidth={1}
            >
              <VStack>
                <Text fontSize={16} fontWeight={600}>목표일</Text>
                <Text fontSize={14} color="#777777" mt={1}>
                  {calendarState.end}
                </Text>
              </VStack>
              <Button
                  w={120}
                  h={45}
                  bg="#37C4B9"
                  borderRadius="md"
                  _pressed={{
                    bg: "#2BA89E"
                  }}
                  onPress={() => setOpen(2)}
              >
                <Text color={color.white} fontWeight={500}>목표일 선택</Text>
              </Button>
            </HStack>
            {/*<Box w="100%" h={38} bg="#F0F0F0" justifyContent="center">*/}
            {/*  <Text fontSize={16} marginLeft={4} fontWeight={400}>*/}
            {/*    읽기 현황*/}
            {/*  </Text>*/}
            {/*</Box>*/}

            {/* 하단 버튼들 */}
            <View
                style={{
                  padding: 16,
                  marginTop: 40,
                  marginBottom: 20
                }}
            >
              <Button
                  w="100%"
                  h={55}
                  bg="#37C4B9"
                  borderRadius="md"
                  mb={3}
                  _pressed={{
                    bg: "#2BA89E"
                  }}
                  onPress={onOpen}
              >
                <Text color={color.white} fontSize={16} fontWeight={500}>일독 설정하기</Text>
              </Button>

              <Button
                  w="100%"
                  h={55}
                  bg="white"
                  borderWidth={1}
                  borderColor="#37C4B9"
                  borderRadius="md"
                  _pressed={{
                    bg: "#F5F5F5"
                  }}
                  onPress={onReset}
              >
                <Text color="#37C4B9" fontSize={16} fontWeight={500}>설정초기화</Text>
              </Button>
            </View>
          </Box>
        </ScrollView>

        {/* 바텀시트 컴포넌트 */}
        <Actionsheet isOpen={isOpen} onClose={onClose}>
          <Actionsheet.Content borderTopRadius="15" bg="white">
            <Box w="100%" h={60} px={4} justifyContent="center" alignItems="center">
              <Text fontSize={18} fontWeight="600">
                성경 일독 선택 <Text color="#37C4B9">(탭 1)</Text>
              </Text>
            </Box>

            <View style={{ width: '100%', padding: 16, flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center' }}>
              {/* 카테고리 버튼들 */}
              <Button
                  w="30%"
                  h={55}
                  m={1}
                  bg="#37C4B9"
                  borderRadius="md"
                  _pressed={{ bg: "#2BA89E" }}
                  onPress={() => handleSelectBibleCategory("성경")}
              >
                <Text color="white" fontWeight="500">성경</Text>
              </Button>

              <Button
                  w="30%"
                  h={55}
                  m={1}
                  bg="#E8F8F7"
                  borderRadius="md"
                  _pressed={{ bg: "#D5F0EE" }}
                  onPress={() => handleSelectBibleCategory("구약")}
              >
                <Text color="#37C4B9" fontWeight="500">구약</Text>
              </Button>

              <Button
                  w="30%"
                  h={55}
                  m={1}
                  bg="#E8F8F7"
                  borderRadius="md"
                  _pressed={{ bg: "#D5F0EE" }}
                  onPress={() => handleSelectBibleCategory("신약")}
              >
                <Text color="#37C4B9" fontWeight="500">신약</Text>
              </Button>

              <Button
                  w="30%"
                  h={55}
                  m={1}
                  bg="#E8F8F7"
                  borderRadius="md"
                  _pressed={{ bg: "#D5F0EE" }}
                  onPress={() => handleSelectBibleCategory("모세오경")}
              >
                <Text color="#37C4B9" fontWeight="500">모세오경</Text>
              </Button>

              <Button
                  w="30%"
                  h={55}
                  m={1}
                  bg="#E8F8F7"
                  borderRadius="md"
                  _pressed={{ bg: "#D5F0EE" }}
                  onPress={() => handleSelectBibleCategory("시편")}
              >
                <Text color="#37C4B9" fontWeight="500">시편</Text>
              </Button>
            </View>

            <Box w="100%" p={4}>
              <Button
                  w="100%"
                  h={55}
                  mb={2}
                  bg="#37C4B9"
                  borderRadius="md"
                  _pressed={{ bg: "#2BA89E" }}
                  onPress={() => {
                    // 여기에 일독 설정 완료 로직
                    onClose();
                  }}
              >
                <Text color="white" fontSize={16} fontWeight="500">일독 설정 완료</Text>
              </Button>
            </Box>
          </Actionsheet.Content>
        </Actionsheet>
      </>
  );
}