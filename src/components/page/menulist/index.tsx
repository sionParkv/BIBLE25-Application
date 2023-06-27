import { Box, Button, Center, Flex, HStack, ScrollView, Text, VStack } from 'native-base';
import { useBaseStyle, useNativeNavigation } from '../../../hooks';
import FooterLayout from '../../layout/footer/footer';
import SectionHeaderLayout from '../../layout/header/sectionHeader';
import { TouchableOpacity } from 'react-native';

export default function MenuListScreen() {
  const { color } = useBaseStyle();
  const { navigation, route } = useNativeNavigation();

  return (
    <>
      <SectionHeaderLayout
        {...{
          name: '말씀노트',
          type: 'drawer',
          darkmode: false,
          advertise: false,
        }}
      />
      <ScrollView bg={color.white}>
        <VStack minH={'100px'} borderBottomColor={color.status} borderBottomWidth={1}>
          <HStack padding={1}>
            <TouchableOpacity style={{ width: '85%' }}>
              <Box>
                <Flex>
                  <Text fontSize={'16px'} margin={1} fontWeight={600}>
                    창세기 19장
                  </Text>
                  <Text fontSize={'16px'} margin={1} fontWeight={200} color={'#464646'}>
                    꼭기억하고 싶은 말씀이군
                  </Text>
                  <Text fontSize={'12px'} margin={1} color={'#BCBCBC'}>
                    2023-05-12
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

        {/* <Center marginTop={12}>
          <Text color={color.gray8}>저장된 말씀 노트가 없습니다.</Text>
        </Center> */}
      </ScrollView>
      <FooterLayout />
    </>
  );
}
