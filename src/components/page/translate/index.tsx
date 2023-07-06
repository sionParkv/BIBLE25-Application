import { useIsFocused } from '@react-navigation/native';
import { Checkbox } from 'native-base';
import { useEffect, useState } from 'react';
import { View, ScrollView } from 'react-native';
import { Button, Text } from 'native-base';
import { useBaseStyle, useNativeNavigation } from '../../../hooks';
import { defaultStorage } from '../../../utils/mmkv';
import BackHeaderLayout from '../../layout/header/backHeader';
import { gFontFamily } from '../../../constant/global';

export default function TranslateScreen() {
  const { color } = useBaseStyle();

  const { navigation } = useNativeNavigation();

  const [bibleNames, setBibleNames] = useState<String[]>([]);

  const isFocused = useIsFocused();

  useEffect(() => {
    const mmkv = defaultStorage.getString('bibleNames');

    if (mmkv) {
      const result = JSON.parse(mmkv);
      setBibleNames(result);
    }
  }, [isFocused]);

  const onPress = () => {
    navigation.navigate('BibleScreen');
    defaultStorage.set('bibleNames', JSON.stringify(bibleNames));
  };

  // const onChecked = (check: boolean, name: string) => {
  //   dispatch(translateSlice.actions.todo({ check, name }));
  // };

  const onChecked = (check: boolean, name: string) => {
    if (bibleNames.length === 1 && bibleNames.includes(name)) {
      return;
    } else {
      setBibleNames((pre) =>
        check ? pre.concat(name) : pre.filter((data) => data !== name)
      );
    }
  };

  const RenderItems = ({ text, keys }: { text: string; keys: string }) => {
    return (
      <View
        style={{
          borderBottomColor: '#ECECEC',
          borderBottomWidth: 1
        }}
      >
        <Checkbox
          value={keys}
          onChange={(e) => onChecked(e, keys)}
          isChecked={bibleNames.includes(keys)}
        >
          <Text
            style={{
              fontFamily: gFontFamily,
              padding: 10,
              color: 'black'
            }}
          >
            {text}
          </Text>
        </Checkbox>
      </View>
    );
  };

  const fontSize = 20;

  /* const BibleItem = ({ name, display }: { name: string; display: string }) => (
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
 */
  return (
    <>
      <BackHeaderLayout title="번역본 선택" />
      <View style={{ marginLeft: 16 }}>
        <ScrollView style={{ backgroundColor: color.white }}>
          <RenderItems text={`NKRV     개역개정`} keys={'nkrv'} />
          <RenderItems text={`KRV       개역한글`} keys={'krv'} />
          <RenderItems text={`KJV        KJV`} keys={'kjv'} />
          <RenderItems text={`ASV        ASV`} keys={'asv'} />
          <RenderItems text={`RSV        RSV`} keys={'rsv'} />
          <RenderItems text={`CHA      중국어`} keys={'cha'} />
          <RenderItems text={`JPS       일본어`} keys={'jps'} />
          <RenderItems text={`SCH      독일어`} keys={'sch'} />
          <RenderItems text={`LSG      프랑스어`} keys={'lsg'} />
          <RenderItems text={`LND      이태리어`} keys={'lnd'} />
          <RenderItems text={`SRV      스페인어`} keys={'srv'} />
          <RenderItems text={`RST      러시아어`} keys={'rst'} />
          <RenderItems text={`SWE     스웨덴어`} keys={'swe'} />
        </ScrollView>
      </View>

      <View>
        <Button
          bg={color.bible}
          width={'100%'}
          height={'60px'}
          size={6}
          onPress={onPress}
        >
          <Text style={{ color: color.white }} fontSize={24}>
            적 용
          </Text>
        </Button>
      </View>
    </>
  );
}
