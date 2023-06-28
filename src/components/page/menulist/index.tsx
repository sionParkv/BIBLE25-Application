import { Box, Button, Center, Flex, HStack, ScrollView, Text, VStack } from 'native-base';
import { useBaseStyle, useNativeNavigation } from '../../../hooks';
import FooterLayout from '../../layout/footer/footer';
import SectionHeaderLayout from '../../layout/header/sectionHeader';
import { TouchableOpacity } from 'react-native';
import { bibleSetting, defineSQL, fetchSql } from '../../../utils';
import { useEffect, useState } from 'react';
import { isEmpty } from 'lodash';
import { BibleStep, groupObjectsByTwoCriteria } from '../../../utils/define';
import dayjs from 'dayjs';
import { useIsFocused } from '@react-navigation/native';
import SplashScreen from 'react-native-splash-screen';

export default function MenuListScreen() {
  const { color } = useBaseStyle();

  const { navigation, route } = useNativeNavigation();

  const [data, setData] = useState<any[]>([]);

  const isFocused = useIsFocused();

  const name = String(route.params?.name).includes('형광펜')
    ? `${route.params?.name}이`
    : `${route.params?.name}가`;
  const selectSql = `${defineSQL(['*'], 'SELECT', 'bible_setting', {
    WHERE: { type: '?' },
  })}`;

  const onNavigate = () => {
    navigation.navigate('MenuDetailScreen', {});
  };
  /**
   * @type {형광펜 = 1 북마크 = 2 말씀노트 = 3 즐겨찾기 = 4 }
   */
  useEffect(() => {
    switch (route.params?.name ?? '') {
      case '북마크':
        fetchSql(bibleSetting, selectSql, [2]).then((res: any) => {
          setData(res);
        });
        break;
      case '형광펜':
        fetchSql(bibleSetting, selectSql, [1]).then((res: any) => {
          setData(res);
        });
        break;
      case '말씀노트':
        fetchSql(bibleSetting, selectSql, [3]).then((res: any) => {
          setData(res);
        });
        break;
      case '즐겨찾기':
        fetchSql(bibleSetting, selectSql, [4]).then((res: any) => {
          setData(res);
        });
        break;
      default:
        break;
    }
  }, [route]);

  const RenderComponent = (): JSX.Element => {
    switch (route.params?.name ?? '') {
      case '북마크':
        const groupedObjects = groupObjectsByTwoCriteria(data, 'book', 'jang', 'color');
        return (
          <>
            {Object.values(groupedObjects)?.map((data: any, index) => (
              <VStack
                minH={'100px'}
                w={'100%'}
                borderBottomColor={color.status}
                borderBottomWidth={1}
                key={index * 11}
              >
                <HStack padding={1}>
                  <TouchableOpacity style={{ width: '85%' }} onPress={() => onNavigate()}>
                    <Box>
                      <Flex>
                        <Text fontSize={'16px'} margin={1} fontWeight={600}>
                          {data[0].title}
                          <Box bg={data[0].color} borderRadius={'50'} w={'12px'} h={'12px'} />
                        </Text>
                        <Text fontSize={'16px'} margin={1} fontWeight={400} color={'#464646'}>
                          {`${BibleStep[data[0].book - 1].name} ${data[0].jang} : ${String(
                            data.map(({ jul }: any) => jul)
                          )}`}
                        </Text>
                        <Text fontSize={'12px'} margin={1} color={'#BCBCBC'}>
                          {dayjs(data[0].is_time).format('YYYY-MM-DD')}
                        </Text>
                      </Flex>
                    </Box>
                  </TouchableOpacity>
                  <Button bg={'#F68B87'} w={'39px'} h={'26px'} padding={0} marginTop={2}>
                    <Text fontSize={'14px'} color={color.white}>
                      삭제
                    </Text>
                  </Button>
                </HStack>
              </VStack>
            ))}
          </>
        );
      case '형광펜':
        return <></>;

      case '말씀노트':
        return (
          <>
            {data.map(({ title, book, jang, is_time }, index) => (
              <VStack
                minH={'100px'}
                w={'100%'}
                borderBottomColor={color.status}
                borderBottomWidth={1}
                key={index * 11}
              >
                <HStack padding={1}>
                  <TouchableOpacity style={{ width: '85%' }} onPress={() => onNavigate()}>
                    <Box>
                      <Flex>
                        <Text fontSize={'16px'} margin={1} fontWeight={600}>
                          {BibleStep[book - 1].name} {jang}장
                        </Text>
                        <Text fontSize={'16px'} margin={1} fontWeight={200} color={'#464646'}>
                          {title}
                        </Text>
                        <Text fontSize={'12px'} margin={1} color={'#BCBCBC'}>
                          {dayjs(is_time).format('YYYY-MM-DD')}
                        </Text>
                      </Flex>
                    </Box>
                  </TouchableOpacity>

                  <Button bg={'#F68B87'} w={'39px'} h={'26px'} padding={0} marginTop={2}>
                    <Text fontSize={'14px'} color={color.white}>
                      삭제
                    </Text>
                  </Button>
                </HStack>
              </VStack>
            ))}
          </>
        );

      case '즐겨찾기':
        return <></>;

      default:
        return <></>;
    }
  };

  return (
    <>
      <SectionHeaderLayout
        {...{
          name: route.params?.name ?? '',
          type: 'drawer',
          darkmode: false,
          advertise: false,
        }}
      />
      <ScrollView bg={color.white}>
        {isEmpty(data) ? (
          <Center marginTop={12}>
            <Text color={color.gray8}>{`저장된 ${name} 없습니다.`}</Text>
          </Center>
        ) : (
          <RenderComponent />
        )}
      </ScrollView>
      <FooterLayout />
    </>
  );
}
