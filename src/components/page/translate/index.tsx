import { Box, Checkbox, ScrollView, Text } from 'native-base';
import { NativeModules } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { gFontFamily } from '../../../constant/global';
import { useBaseStyle } from '../../../hooks';
import { translateSlice } from '../../../provider/redux/slice';
import SectionHeaderLayout from '../../layout/header/sectionHeader';

export default function TranslateScreen() {
  const { color } = useBaseStyle();

  const nameState = useSelector(
    (state: combineType) => state.translate
  ) as string[];

  const dispatch = useDispatch();

  // const onChecked = (check: boolean, name: string) => {
  //   dispatch(translateSlice.actions.todo({ check, name }));
  // };

  const onChecked = (check: boolean, name: string) => {
    dispatch(translateSlice.actions.todo({ check, name }));
  };

  const fontSize = 20;

  const BibleItem = ({ name, display }: { name: string; display: string }) => (
    <Box padding={2} borderBottomColor={'#ECECEC'} borderBottomWidth={1}>
      <Checkbox
        value={name}
        onChange={(e) => onChecked(e, name)}
        isChecked={nameState.includes(name)}
      >
        <Text fontFamily={gFontFamily} fontSize={fontSize} width={60}>
          {name.toUpperCase()}
        </Text>
        <Text
          fontFamily={gFontFamily}
          fontSize={fontSize}
          style={{ marginLeft: 20 }}
        >
          {display}
        </Text>
      </Checkbox>
    </Box>
  );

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
        <BibleItem name="nkrv" display="개역개정" />
        <BibleItem name="krv" display="개역한글" />
        <BibleItem name="kjv" display="KJV" />
        <BibleItem name="asv" display="ASV" />
        <BibleItem name="rsv" display="RSV" />
        <BibleItem name="cha" display="중국어" />
        <BibleItem name="jps" display="일본어" />
        <BibleItem name="sch" display="독일어" />
        <BibleItem name="lsg" display="프랑스어" />
        <BibleItem name="lnd" display="이태리어" />
        <BibleItem name="srv" display="스페인어" />
        <BibleItem name="rst" display="러시아어" />
        <BibleItem name="swe" display="스웨덴어" />
      </ScrollView>
    </>
  );
}
