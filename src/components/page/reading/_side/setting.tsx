import {
  Box,
  Button,
  Center,
  HStack,
  Progress,
  Text,
  VStack,
  useDisclose
} from 'native-base';
import { useBaseStyle, useNativeNavigation } from '../../../../hooks';
import Calender from '../../../section/calendar';
<<<<<<< HEAD
import { useEffect, useState } from 'react';
import dayjs from 'dayjs';
import { defaultStorage } from '../../../../utils/mmkv';
=======
import { useState } from 'react';
import dayjs from 'dayjs';
>>>>>>> a59e4a51 (test)

interface Props { }
export default function SettingSidePage({ }: Props) {
  const { color } = useBaseStyle();
<<<<<<< HEAD
  const [open, setOpen] = useState<number>(0);

  const { navigation } = useNativeNavigation();

<<<<<<< HEAD
  const mmkv = defaultStorage.getString('calender');

  const s1Day = (cDay: Date, fDay: Date) => {
    return dayjs(cDay).diff(fDay, 'day');
  };
  const s2Day = (lDay: Date, fDay: Date) => {
    return dayjs(lDay).diff(fDay, 'day');
  };

  // ! 시작, 끝 날짜 분리
=======
>>>>>>> a59e4a51 (test)
=======
  const [open, setOpen] = useState<number>(0)

  const { navigation } = useNativeNavigation();

  const s1Day = (cDay: Date, fDay: Date) => {

    return dayjs(cDay).diff(fDay, "day") + 1
  }
  const s2Day = (lDay: Date, fDay: Date) => {

    return dayjs(lDay).diff(fDay, "day")
  }


  // ! 시작, 끝 날짜 분리
>>>>>>> ec0dc053 (add)
  const [calendarState, setCalenderState] = useState<{
    start: string;
    end: string;
  }>({
    start: dayjs(new Date()).format('YYYY년 MM월DD일'),
    end: dayjs(new Date()).format('YYYY년 MM월DD일')
  });

  const onDateChange = (date: string) => {
<<<<<<< HEAD
<<<<<<< HEAD
    if (open === 1) {
      setCalenderState((pre) => ({
        ...pre,
        start: dayjs(date).format('YYYY년 MM월DD일')
      }));

      if (mmkv) {
        const { end } = JSON.parse(mmkv);
        end
          ? defaultStorage.set(
              'calender',
              JSON.stringify({ start: new Date(date), end })
            )
          : defaultStorage.set(
              'calender',
              JSON.stringify({ start: new Date(date) })
            );
      } else {
        defaultStorage.set(
          'calender',
          JSON.stringify({ start: new Date(date) })
        );
      }
    } else {
      setCalenderState((pre) => ({
        ...pre,
        end: dayjs(date).format('YYYY년 MM월DD일')
      }));
    }

    if (mmkv) {
      const { start } = JSON.parse(mmkv);
      start
        ? defaultStorage.set(
            'calender',
            JSON.stringify({ end: new Date(date), start })
          )
        : defaultStorage.set(
            'calender',
            JSON.stringify({ end: new Date(date) })
          );
    } else {
      defaultStorage.set('calender', JSON.stringify({ end: new Date(date) }));
    }
  };

  useEffect(() => {
    if (mmkv) {
      const result = JSON.parse(mmkv);

      setCalenderState({
        start: dayjs(result.start ?? new Date()).format('YYYY년 MM월DD일'),
        end: dayjs(result.end ?? new Date()).format('YYYY년 MM월DD일')
      });
    }
  }, []);
=======
    setCalenderState(pre => ({ ...pre, start: dayjs(date).format('YYYY년 MM월DD일') }))
=======
    open === 1 && setCalenderState(pre => ({ ...pre, start: dayjs(date).format('YYYY년 MM월DD일') }));
    open === 2 && setCalenderState(pre => ({ ...pre, end: dayjs(date).format('YYYY년 MM월DD일') }));
>>>>>>> ec0dc053 (add)
  };
>>>>>>> a59e4a51 (test)

  const onNavigate = () => {
    navigation.navigate('ProgressScreen', {});
  };

  return (
    <>
      <Calender isOpen={open} onClose={setOpen} onChange={onDateChange} />
      <Box bg={color.white}>
        <VStack h={70} borderBottomColor={color.status} borderBottomWidth={1}>
          <HStack>
            <Box w={'75%'} bg={color.white}>
              <Text fontSize={16} marginTop={3} marginLeft={3} fontWeight={600}>
                시작일
              </Text>
              <Text fontSize={14} marginLeft={3} style={{ color: color.gray8 }}>
                {calendarState.start}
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
                onPress={() => setOpen(1)}
              >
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
                {calendarState.end}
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
                onPress={() => setOpen(2)}
              >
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

        <VStack
          h={'90px'}
          borderBottomColor={color.status}
          borderBottomWidth={1}
        >
          <HStack>
            <Box w={'75%'} bg={color.white}>
              <Text fontSize={16} marginTop={3} marginLeft={3} fontWeight={600}>
                {/* {'경과일수' s1Day()'/'s2Day()} */}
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
                70%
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
                학습장수 3/100
              </Text>
              <Progress
                value={3}
                w={'60%'}
                _filledTrack={{
                  bg: color.bible
                }}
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
                70%
              </Text>
            </Box>
          </HStack>
        </VStack>

        <Box w={'100%'} h={38} bg={color.status}>
          <Text marginTop={2} marginLeft={3} color={color.gray1}>
            듣기 현황
          </Text>
        </Box>

        <VStack
          h={'90px'}
          borderBottomColor={color.status}
          borderBottomWidth={1}
        >
          <HStack>
            <Box w={'75%'} bg={color.white}>
              <Text fontSize={16} marginTop={3} marginLeft={3} fontWeight={600}>
                경과일수 0/0
              </Text>
              <Progress
                value={0}
                w={'60%'}
                _filledTrack={{
                  bg: color.bible
                }}
                marginTop={3}
                marginLeft={3}
              />

              <Text fontSize={14} marginLeft={3} style={{ color: color.bible }}>
                0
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
                학습장수 0/0
              </Text>
              <Progress
                value={0}
                w={'60%'}
                _filledTrack={{
                  bg: color.bible
                }}
                marginTop={3}
                marginLeft={3}
              />

              <Text fontSize={14} marginLeft={3} style={{ color: color.bible }}>
                0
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
        <Center mt={5}>
          <Button
            w={'80%'}
            h={10}
            bg={color.bible}
            marginBottom={2}
            onPress={onNavigate}
          >
            진도현황
          </Button>
          <Button
            w={'80%'}
            h={10}
            bg={color.white}
            marginBottom={6}
            borderColor={color.bible}
            borderWidth={'1'}
            padding={2}
<<<<<<< HEAD
            onPress={() => {}}
=======
            onPress={() => { }}
>>>>>>> a59e4a51 (test)
          >
            <Text color={color.bible}>설정초기화</Text>
          </Button>
        </Center>
      </Box>
    </>
  );
}
