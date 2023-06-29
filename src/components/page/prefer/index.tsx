import { Box, HStack, VStack, Text } from 'native-base';
import FooterLayout from '../../layout/footer/footer';
import SectionHeaderLayout from '../../layout/header/sectionHeader';
import { useBaseStyle } from '../../../hooks';
import Toggle from 'react-native-toggle-element';

import { WithLocalSvg } from 'react-native-svg';
export default function PreferencesScreen() {
  const { color } = useBaseStyle();

  return (
    <>
      <SectionHeaderLayout
        {...{
          name: '환경설정',
          type: 'drawer',
          darkmode: false,
          advertise: false,
        }}
      />
      <VStack h={70} borderBottomColor={color.status} borderBottomWidth={1} bg={color.white}>
        <HStack>
          <Box w={'15%'} flexDirection={'row'} justifyContent={'center'} alignSelf={'center'}>
            <WithLocalSvg width={22} height={22} asset={require('../../../assets/svg/alarm.svg')} />
          </Box>
          <Box w={'60%'} bg={color.white}>
            <Text fontSize={16} marginTop={3} marginLeft={3} fontWeight={600}>
              푸쉬알림
            </Text>
            <Text fontSize={14} marginLeft={3} style={{ color: color.gray8 }}>
              휴대폰 알림 메뉴 푸시 설정
            </Text>
          </Box>
          <Box w={'25%'} bg={color.white}>
            <Toggle
              value={false}
              thumbStyle={{
                backgroundColor: color.bible,
              }}
              onPress={(newState) => newState}
              leftTitle="on"
              rightTitle="off"
              /*               containerStyle={}
               */ trackBarStyle={{
                backgroundColor: color.white,
              }}
              trackBar={{
                borderActiveColor: color.bible,
                borderInActiveColor: color.gray8,
                width: 200,
                height: 50,
                borderWidth: 2,
              }}
            />
          </Box>
        </HStack>
      </VStack>
      <VStack h={70} borderBottomColor={color.status} borderBottomWidth={1} bg={color.white}>
        <HStack>
          <Box w={'15%'} flexDirection={'row'} justifyContent={'center'} alignSelf={'center'}>
            <WithLocalSvg
              width={22}
              height={22}
              asset={require('../../../assets/svg/pop_up.svg')}
            />
          </Box>
          <Box w={'60%'} bg={color.white}>
            <Text fontSize={16} marginTop={3} marginLeft={3} fontWeight={600}>
              푸쉬팝업
            </Text>
            <Text fontSize={14} marginLeft={3} style={{ color: color.gray8 }}>
              휴대폰 팝업 메뉴 푸시 설정
            </Text>
          </Box>
          <Box w={'15%'} bg={color.white}>
            <Toggle value={false} onPress={(newState) => newState} leftTitle="Right" />
          </Box>
        </HStack>
      </VStack>
      <VStack h={70} borderBottomColor={color.status} borderBottomWidth={1} bg={color.white}>
        <HStack>
          <Box w={'15%'} flexDirection={'row'} justifyContent={'center'} alignSelf={'center'}>
            <WithLocalSvg
              width={22}
              height={22}
              asset={require('../../../assets/svg/office.svg')}
            />
          </Box>
          <Box w={'70%'} bg={color.white}>
            <Text fontSize={16} marginTop={3} marginLeft={3} fontWeight={600}>
              개발 및 버전정보
            </Text>
            <Text fontSize={14} marginLeft={3} style={{ color: color.gray8 }}>
              사단법인 바이블25
            </Text>
          </Box>
        </HStack>
      </VStack>
      <VStack h={70} borderBottomColor={color.status} borderBottomWidth={1} bg={color.white}>
        <HStack>
          <Box w={'15%'} flexDirection={'row'} justifyContent={'center'} alignSelf={'center'}>
            <WithLocalSvg width={22} height={22} asset={require('../../../assets/svg/heart.svg')} />
          </Box>
          <Box w={'70%'} bg={color.white}>
            <Text fontSize={16} marginTop={3} marginLeft={3} fontWeight={600}>
              후원하기
            </Text>
            <Text fontSize={14} marginLeft={3} style={{ color: color.gray8 }}>
              성도님들과 함께
            </Text>
          </Box>
        </HStack>
      </VStack>
      <FooterLayout />
    </>
  );
}
