import { Box, Checkbox, ScrollView, Text } from 'native-base';
import { useDispatch, useSelector } from 'react-redux';
import { useBaseStyle } from '../../../hooks';
import { translateSlice } from '../../../provider/redux/slice';
import SectionHeaderLayout from '../../layout/header/sectionHeader';

export default function TranslateScreen() {
  const { color } = useBaseStyle();

  const nameState = useSelector(
    (state: combineType) => state.translate
  ) as string[];

  const dispatch = useDispatch();

  const onChecked = (check: boolean, name: string) => {
    dispatch(translateSlice.actions.todo({ check, name }));
  };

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
          <Checkbox
            value="nkrv"
            onChange={(e) => onChecked(e, 'nkrv')}
            isChecked={nameState.includes('nkrv')}
          >
            <Text fontFamily={'S-CoreDream-6Bold'}>{`NKRV     개역개정`}</Text>
          </Checkbox>
        </Box>
        <Box padding={2} borderBottomColor={'#ECECEC'} borderBottomWidth={1}>
          <Checkbox
            value="krv"
            onChange={(e) => onChecked(e, 'krv')}
            isChecked={nameState.includes('krv')}
          >
            <Text fontFamily={'S-CoreDream-6Bold'}>{`KRV       개역한글`}</Text>
          </Checkbox>
        </Box>
        <Box padding={2} borderBottomColor={'#ECECEC'} borderBottomWidth={1}>
          <Checkbox
            value="kjv"
            onChange={(e) => onChecked(e, 'kjv')}
            isChecked={nameState.includes('kjv')}
          >
            <Text fontFamily={'S-CoreDream-6Bold'}>{`KJV        KJV`}</Text>
          </Checkbox>
        </Box>
        <Box padding={2} borderBottomColor={'#ECECEC'} borderBottomWidth={1}>
          <Checkbox
            value="asv"
            onChange={(e) => onChecked(e, 'asv')}
            isChecked={nameState.includes('asv')}
          >
            <Text fontFamily={'S-CoreDream-6Bold'}>{`ASV        ASV`}</Text>
          </Checkbox>
        </Box>
        <Box padding={2} borderBottomColor={'#ECECEC'} borderBottomWidth={1}>
          <Checkbox
            value="rsv"
            onChange={(e) => onChecked(e, 'rsv')}
            isChecked={nameState.includes('rsv')}
          >
            <Text fontFamily={'S-CoreDream-6Bold'}>{`RSV        RSV`}</Text>
          </Checkbox>
        </Box>
        <Box padding={2} borderBottomColor={'#ECECEC'} borderBottomWidth={1}>
          <Checkbox
            value="cha"
            onChange={(e) => onChecked(e, 'cha')}
            isChecked={nameState.includes('cha')}
          >
            <Text fontFamily={'S-CoreDream-6Bold'}>{`CHA      중국어`}</Text>
          </Checkbox>
        </Box>
        <Box padding={2} borderBottomColor={'#ECECEC'} borderBottomWidth={1}>
          <Checkbox
            value="jps"
            onChange={(e) => onChecked(e, 'jps')}
            isChecked={nameState.includes('jps')}
          >
            <Text fontFamily={'S-CoreDream-6Bold'}>{`JPS       일본어`}</Text>
          </Checkbox>
        </Box>
        <Box padding={2} borderBottomColor={'#ECECEC'} borderBottomWidth={1}>
          <Checkbox
            value="sch"
            onChange={(e) => onChecked(e, 'sch')}
            isChecked={nameState.includes('sch')}
          >
            <Text fontFamily={'S-CoreDream-6Bold'}>{`SCH      독일어`}</Text>
          </Checkbox>
        </Box>
        <Box padding={2} borderBottomColor={'#ECECEC'} borderBottomWidth={1}>
          <Checkbox
            value="lsg"
            onChange={(e) => onChecked(e, 'lsg')}
            isChecked={nameState.includes('lsg')}
          >
            <Text fontFamily={'S-CoreDream-6Bold'}>{`LSG      프랑스어`}</Text>
          </Checkbox>
        </Box>
        <Box padding={2} borderBottomColor={'#ECECEC'} borderBottomWidth={1}>
          <Checkbox
            value="lnd"
            onChange={(e) => onChecked(e, 'lnd')}
            isChecked={nameState.includes('lnd')}
          >
            <Text fontFamily={'S-CoreDream-6Bold'}>{`LND      이태리어`}</Text>
          </Checkbox>
        </Box>
        <Box padding={2} borderBottomColor={'#ECECEC'} borderBottomWidth={1}>
          <Checkbox
            value="srv"
            onChange={(e) => onChecked(e, 'srv')}
            isChecked={nameState.includes('srv')}
          >
            <Text fontFamily={'S-CoreDream-6Bold'}>{`SRV      스페인어`}</Text>
          </Checkbox>
        </Box>
        <Box padding={2} borderBottomColor={'#ECECEC'} borderBottomWidth={1}>
          <Checkbox
            value="rst"
            onChange={(e) => onChecked(e, 'rst')}
            isChecked={nameState.includes('rst')}
          >
            <Text fontFamily={'S-CoreDream-6Bold'}>{`RST      러시아어`}</Text>
          </Checkbox>
        </Box>
        <Box padding={2} borderBottomColor={'#ECECEC'} borderBottomWidth={1}>
          <Checkbox
            value="swe"
            onChange={(e) => onChecked(e, 'swe')}
            isChecked={nameState.includes('swe')}
          >
            <Text fontFamily={'S-CoreDream-6Bold'}>{`SWE     스웨덴어`}</Text>
          </Checkbox>
        </Box>
      </ScrollView>
    </>
  );
}
