import { Text, View } from 'native-base';
import { useBaseStyle, useNativeNavigation } from '../../../../hooks';
import { shallowEqual, useDispatch, useSelector } from 'react-redux';
import { BibleNewDB, fetchSql } from '../../../../utils';
import { memo, useEffect, useState } from 'react';
import { TouchableOpacity } from 'react-native';
import { bibleTextSlice } from '../../../../provider/redux/slice';
import FontAwesomeIcon from 'react-native-vector-icons/FontAwesome';
import ContainerFlatList from '../../../section/containerFlatList';
import Highlighter from 'react-native-highlight-words';
import { defaultStorage } from '../../../../utils/mmkv';
import { useIsFocused } from '@react-navigation/native';
import { background } from 'native-base/lib/typescript/theme/styled-system';
import Swipeable from 'react-native-gesture-handler/Swipeable';


/**
 *
 * 성경 화면
 *
 */

interface PropsType {
  jul: number;
  content: string;
}

function BibleSubPage({ BOOK, JANG, markData }: any) {
  const { color } = useBaseStyle();
  const dispatch = useDispatch();
  const [data, setData] = useState<{ content: string; jul: number }[]>([]);
  const { route } = useNativeNavigation();

  console.log(BOOK, JANG, markData);

  const mapState = (state: combineType) => ({
    textState: state.bible as bibleTextType
  });

  const { textState } = useSelector(mapState, shallowEqual);

  const isFocused = useIsFocused();

  const fontStyle = JSON.parse(defaultStorage.getString('fontStyle') ?? '');

  useEffect(() => {
    const mmkv = defaultStorage.getString('bibleNames');

    if (mmkv) {
      const dataSelectSql = `SELECT content, jul FROM bible_${BOOK} WHERE type in(${JSON.parse(
        mmkv
      )
        .map((val: string) => (val = "'" + val + "'"))
        .join(',')})  and jang =${JANG} order by jul ,sequence ASC`;

      fetchSql(BibleNewDB, dataSelectSql, []).then((res: any) => {
        setData(res);
      });
    }
  }, [BOOK, JANG, isFocused]);

  const onTextSelect = (jul: number, content: string) => {
    dispatch(bibleTextSlice.actions.innerData({ jul, content }));
  };

  const onTextStyles = (jul: number): any => {
    const checked = textState.value.find((data: any) => data.jul === jul);
    if (checked) {
      return {
        color: '#B23C0A'
      };
    }
    return {
      color: fontStyle?.fontColor
    };
  };

  const onTextBgStyles = (jul: number): any => {
    if (markData.length === 0) return {};
    const find = markData.find(
      (data: any) => data.jul === jul && data.type === 2
    );

    if (!find) return {};
    return { backgroundColor: find.color };
  };

  const RenderBookmarkIcon = ({ jul }: { jul: number }) => {
    if (markData.length === 0) return <></>;

    const find = markData.find(
      (data: any) => data.jul === jul && data.type === 1
    );

    if (!find) return <></>;

    return (
      <FontAwesomeIcon
        name="bookmark"
        style={{ marginLeft: 2 }}
        color={find.color}
      />
    );
  };

  const ListItem = ({ item }: { item: PropsType }) => {
    return (
      <>
        <View
          style={{
            flexDirection: 'row',
            marginLeft: 4,
            paddingBottom: 10,
            padding: 4,
            width: '95%'
            // backgroundColor: 'red'
          }}
        >
          <Text
            style={{ color: fontStyle?.julColor }}
            marginRight={1}
            marginTop={0.5}
            fontWeight={900}
            fontSize={fontStyle?.size}
            fontFamily={fontStyle?.fontName}
            // backgroundColor="red.300"
          >
            {item.jul}
          </Text>

          <TouchableOpacity
            style={{ marginLeft: 2 }}
            key={`biblekey_${item.jul}`}
            onPress={() => onTextSelect(item.jul, item.content)}
          >
            <Highlighter
              highlightStyle={{ ...onTextBgStyles(item.jul) }}
              searchWords={[item.content]}
              textToHighlight={item.content}
              style={{
                padding: 4,
                marginRight: 2,
                ...onTextStyles(item.jul),
                fontSize: fontStyle?.size,
                fontFamily: fontStyle?.fontName
              }}
            />
          </TouchableOpacity>
          <RenderBookmarkIcon jul={item.jul} />
        </View>
      </>
    );
  };

  const renderLeftActions = (progress, dragX) => {
    // console.log('test');
    // const trans = dragX.interpolate({
    //   inputRange: [0, 50, 100, 101],
    //   outputRange: [-20, 0, 0, 1]
    // });
    return <></>;
  };

  return (
    <>
      {/* <Swipeable renderLeftActions={renderLeftActions}> */}
      <ContainerFlatList
        style={{ backgroundColor: fontStyle?.backgroundColor }}
        data={data}
        renderItem={({ item }) => <ListItem item={item} />}
        keyExtractor={(item, index) => item + index}
        showsVerticalScrollIndicator={false}
        showsHorizontalScrollIndicator={false}
      />
      {/* </Swipeable> */}
    </>
  );
}

export default memo(BibleSubPage);
