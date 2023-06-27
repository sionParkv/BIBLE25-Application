import { HStack, ScrollView, VStack, Text, Button } from 'native-base';
import FooterLayout from '../../layout/footer/footer';
import SectionHeaderLayout from '../../layout/header/sectionHeader';
import { useBaseStyle } from '../../../hooks';

export default function MenuDetailScreen() {
  const { color } = useBaseStyle();

  return (
    <>
      <SectionHeaderLayout
        {...{
          name: '작성',
          type: 'back',
          darkmode: false,
          advertise: false,
        }}
      />
      <VStack minH={'0px'} borderBottomColor={color.status} borderBottomWidth={1}>
        <HStack padding={3} bg={color.white}>
          <Text fontSize={'16px'} margin={1} fontWeight={200} color={'#464646'}>
            꼭기억하고 싶은 말씀이군
          </Text>
        </HStack>
      </VStack>
      <ScrollView bg={color.white}>
        <Text fontSize={'16px'} margin={4} fontWeight={700}>
          창세기 19장
        </Text>

        <VStack marginLeft={3} marginBottom={2}>
          <HStack>
            <Text style={{ color: color.bible }} fontSize={'16px'} marginRight={1} fontWeight={900}>
              {1}
            </Text>
            <Text fontSize={'16px'}>태초에 하나님</Text>
          </HStack>
        </VStack>
        <VStack marginLeft={3} marginBottom={2}>
          <HStack>
            <Text style={{ color: color.bible }} fontSize={'16px'} marginRight={1} fontWeight={900}>
              {1}
            </Text>
            <Text fontSize={'16px'}>태초에 하나님</Text>
          </HStack>
        </VStack>
      </ScrollView>
      <Button w={'100%'} borderRadius={0} bg={color.bible}>
        본문보기
      </Button>

      <FooterLayout />
    </>
  );
}
