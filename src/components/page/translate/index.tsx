import { Box, Checkbox, ScrollView, Text } from 'native-base';
import { useBaseStyle } from '../../../hooks';
import SectionHeaderLayout from '../../layout/header/sectionHeader';

export default function TranslateScreen() {
  const { color } = useBaseStyle();

  return (
    <>
      <SectionHeaderLayout
        {...{
          name: '번역본 선택',
          type: 'back',
          darkmode: false
        }}
      />
      <ScrollView bg={color.white}>
        <Box padding={2} borderBottomColor={'#ECECEC'} borderBottomWidth={1}>
          <Checkbox value="info">
            <Text fontFamily={'S-CoreDream-6Bold'}>{`NKRV     개역개정`}</Text>
          </Checkbox>
        </Box>
        <Box padding={2} borderBottomColor={'#ECECEC'} borderBottomWidth={1}>
          <Checkbox value="info">
            <Text fontFamily={'S-CoreDream-6Bold'}>{`KRV       개역한글`}</Text>
          </Checkbox>
        </Box>
        <Box padding={2} borderBottomColor={'#ECECEC'} borderBottomWidth={1}>
          <Checkbox value="info">
            <Text fontFamily={'S-CoreDream-6Bold'}>{`KJV        KJV`}</Text>
          </Checkbox>
        </Box>
        <Box padding={2} borderBottomColor={'#ECECEC'} borderBottomWidth={1}>
          <Checkbox value="info">
            <Text fontFamily={'S-CoreDream-6Bold'}>{`ASV        ASV`}</Text>
          </Checkbox>
        </Box>
        <Box padding={2} borderBottomColor={'#ECECEC'} borderBottomWidth={1}>
          <Checkbox value="info">
            <Text fontFamily={'S-CoreDream-6Bold'}>{`RSV        RSV`}</Text>
          </Checkbox>
        </Box>
        <Box padding={2} borderBottomColor={'#ECECEC'} borderBottomWidth={1}>
          <Checkbox value="info">
            <Text fontFamily={'S-CoreDream-6Bold'}>{`CHA      중국어`}</Text>
          </Checkbox>
        </Box>
        <Box padding={2} borderBottomColor={'#ECECEC'} borderBottomWidth={1}>
          <Checkbox value="info">
            <Text fontFamily={'S-CoreDream-6Bold'}>{`JPS       일본어`}</Text>
          </Checkbox>
        </Box>
        <Box padding={2} borderBottomColor={'#ECECEC'} borderBottomWidth={1}>
          <Checkbox value="info">
            <Text fontFamily={'S-CoreDream-6Bold'}>{`SCH      독일어`}</Text>
          </Checkbox>
        </Box>
        <Box padding={2} borderBottomColor={'#ECECEC'} borderBottomWidth={1}>
          <Checkbox value="info">
            <Text fontFamily={'S-CoreDream-6Bold'}>{`LSG      프랑스어`}</Text>
          </Checkbox>
        </Box>
        <Box padding={2} borderBottomColor={'#ECECEC'} borderBottomWidth={1}>
          <Checkbox value="info">
            <Text fontFamily={'S-CoreDream-6Bold'}>{`LND      이태리어`}</Text>
          </Checkbox>
        </Box>
        <Box padding={2} borderBottomColor={'#ECECEC'} borderBottomWidth={1}>
          <Checkbox value="info">
            <Text fontFamily={'S-CoreDream-6Bold'}>{`SRV      스페인어`}</Text>
          </Checkbox>
        </Box>
        <Box padding={2} borderBottomColor={'#ECECEC'} borderBottomWidth={1}>
          <Checkbox value="info">
            <Text fontFamily={'S-CoreDream-6Bold'}>{`RST      러시아어`}</Text>
          </Checkbox>
        </Box>
        <Box padding={2} borderBottomColor={'#ECECEC'} borderBottomWidth={1}>
          <Checkbox value="info">
            <Text fontFamily={'S-CoreDream-6Bold'}>{`SWE     스웨덴어`}</Text>
          </Checkbox>
        </Box>
      </ScrollView>
    </>
  );
}
