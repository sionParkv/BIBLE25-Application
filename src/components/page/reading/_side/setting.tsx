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

import { useEffect, useState } from 'react';
import dayjs from 'dayjs';
import { defaultStorage } from '../../../../utils/mmkv';
import { ScrollView } from 'react-native';

<<<<<<< HEAD
interface Props {
  readState: any;
}
export default function SettingSidePage({ readState }: Props) {
=======
interface Props {}
export default function SettingSidePage({}: Props) {
>>>>>>> 4c899e2c (date mmkv input)
  const { color } = useBaseStyle();

  const [open, setOpen] = useState<number>(0);

  const { navigation } = useNativeNavigation();

  const mmkv = defaultStorage.getString('calender');

<<<<<<< HEAD
<<<<<<< HEAD
=======
  const s1Day = (cDay: Date, fDay: Date) => {
    return dayjs(cDay).diff(fDay, 'day');
  };
  const s2Day = (lDay: Date, fDay: Date) => {
    return dayjs(lDay).diff(fDay, 'day');
  };
  console.log(s1Day(JSON.parse(mmkv ?? '').start, JSON.parse(mmkv ?? '').end));
>>>>>>> 4c899e2c (date mmkv input)
=======
>>>>>>> 0b7ad529 (as)
  // ! 시작, 끝 날짜 분리
  const [calendarState, setCalenderState] = useState<{
    start: string;
    end: string;
  }>({
    start: dayjs(new Date()).format('YYYY년MM월DD일'),
    end: dayjs(new Date()).format('YYYY년MM월DD일')
  });
<<<<<<< HEAD
<<<<<<< HEAD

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
    const result = dayjs(nowDate).diff(convertDate('start'), 'day');

    if (result >= 0) {
      return result;
    } else {
      return 0;
    }
  };

  const lapseDif = () => {
    const result = (s2Day() / s1Day()) * 100;

    return result.toFixed(1);
  };
  const sturdyDif = () => {
    const result = (readState.length / 1189) * 100;
    return result.toFixed(1);
  };

=======
>>>>>>> 4c899e2c (date mmkv input)
=======

  const convertDate = (type: 'start' | 'end') => {
    const result: { [key: string]: string } = calendarState;

    return dayjs(
      result[type].replace('년', '-').replace('월', '-').replace('일', '')
    );
  };

  const s1Day = () => {
    const result = dayjs(convertDate('start')).diff(convertDate('end'), 'day');

    console.log(result, convertDate('start'), convertDate('end'));

    return result;
  };

  console.log(s1Day());

  const s2Day = (lDay: Date, fDay: Date) => {
    return dayjs(lDay).diff(fDay, 'day');
  };
<<<<<<< HEAD
  console.log(
    dayjs(
      calendarState.start
        .replace('년', '-')
        .replace('월', '-')
        .replace('일', '')
    ),
    'sdfsdf'
  );
>>>>>>> 0b7ad529 (as)
=======

>>>>>>> 3fe5b93d (as)
  const onDateChange = (date: string) => {
    if (open === 1) {
      const afterChecked = dayjs(date).isAfter(
        convertDate('end').format('YYYY-MM-DD')
      );

      if (afterChecked) {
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
<<<<<<< HEAD
      const beforeChecked = dayjs(date).isBefore(
        convertDate('end').format('YYYY-MM-DD')
      );

      if (beforeChecked) {
        return;
      }

=======
>>>>>>> 4c899e2c (date mmkv input)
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
    navigation.navigate('ProgressScreen', {});
  };

  return (
    <ScrollView>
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
                {`경과일수 ${s2Day()}/${s1Day()}`}
              </Text>
              <Progress
                _filledTrack={{
                  bg: color.bible
                }}
                w={'60%'}
                value={Number(lapseDif())}
                marginTop={3}
                marginLeft={3}
              />

              <Text fontSize={14} marginLeft={3} style={{ color: color.bible }}>
                {s2Day()}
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
                {`${lapseDif()}%`}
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
                {`학습장수 ${readState.length ?? ''} / 1189`}
              </Text>
              <Progress
                value={Number(sturdyDif())}
                w={'60%'}
                _filledTrack={{
                  bg: color.bible
                }}
                marginTop={3}
                marginLeft={3}
              />

              <Text fontSize={14} marginLeft={3} style={{ color: color.bible }}>
                {readState.length}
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
                {`${sturdyDif()}%`}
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
            onPress={() => {}}
          >
            <Text color={color.bible}>설정초기화</Text>
          </Button>
        </Center>
      </Box>
    </ScrollView>
  );
}
