import { Text, View } from 'native-base';
import { shallowEqual, useDispatch, useSelector } from 'react-redux';
import { BibleNewDB, color, fetchSql } from '../../../../utils';
import { memo, useEffect, useState } from 'react';
import { TouchableOpacity } from 'react-native';
import { bibleTextSlice } from '../../../../provider/redux/slice';
import FontAwesomeIcon from 'react-native-vector-icons/FontAwesome';
import ContainerFlatList from '../../../section/containerFlatList';
import Highlighter from 'react-native-highlight-words';
import { defaultStorage } from '../../../../utils/mmkv';
import { useIsFocused } from '@react-navigation/native';
import FloatingButton from '../../../section/floating';
import TrackPlayer from 'react-native-track-player';
import { useNativeNavigation } from '../../../../hooks';
/**
 *
 * @link 성경 화면
 *
 */
interface PropsType {
  jul: number;
  content: string;
}

function BibleSubPage({ markData }: any) {
  const dispatch = useDispatch();
  const [data, setData] = useState<{ content: string; jul: number }[]>([]);

  const { route } = useNativeNavigation();
  const BOOK = defaultStorage.getNumber('bible_book') ?? 1;
  const JANG = defaultStorage.getNumber('bible_jang') ?? 1;

  const mapState = (state: combineType) => ({
    textState: state.bible as bibleTextType
  });

  const { textState } = useSelector(mapState, shallowEqual);
  const fontStyle = JSON.parse(defaultStorage.getString('fontStyle') ?? '');

  const isFocused = useIsFocused();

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
    return () => {};
  }, [BOOK, JANG, TrackPlayer, isFocused]);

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
    if (Array.isArray(markData)) {
      const find = markData?.find(
        (data: any) => data.jul === jul && data.type === 2
      );
      if (!find) {
        return {};
      }
      return { backgroundColor: find?.color };
    } else {
      return {};
    }
  };

  const RenderBookmarkIcon = ({ jul }: { jul: number }) => {
    if (Array.isArray(markData)) {
      const find = markData?.find(
        (data: any) => data.jul === jul && data.type === 1
      );
      if (!find) {
        return <></>;
      }
      return (
        <FontAwesomeIcon
          name="bookmark"
          style={{ marginLeft: 2 }}
          color={find?.color}
        />
      );
    } else {
      return <></>;
    }
  };

  const ListItem = ({ item }: { item: PropsType }) => {
    return (
      <>
        <View
          style={{
            flexDirection: 'row',
            paddingBottom: 10,
            width: '95%'
          }}
        >
          <Text
            style={{
              color:
                fontStyle?.julColor === undefined
                  ? color.bible
                  : fontStyle?.julColor
            }}
            paddingLeft={2}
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

  return (
    <>
      <ContainerFlatList
        style={{
          backgroundColor: fontStyle?.backgroundColor,
          paddingHorizontal: 2
        }}
        data={data}
        renderItem={({ item }) => <ListItem item={item} />}
        keyExtractor={(item, index) => item + index}
        showsVerticalScrollIndicator={false}
        showsHorizontalScrollIndicator={false}
      />

      {textState.value.length !== 0 && (
        <FloatingButton count={textState.value.length} />
      )}
    </>
  );
}

export default memo(BibleSubPage);

// const JulTxt = () => {
//   const [active, setActive] = useState(false)

//   useEffect(() => {
//     active && useDispatch()
//   }, [active])

//   return (
//     <View
//           style={{
//             flexDirection: 'row',
//             paddingBottom: 10,
//             width: '95%'
//           }}
//         >
//           <Text
//             style={{
//               color:
//                 fontStyle?.julColor === undefined
//                   ? color.bible
//                   : fontStyle?.julColor
//             }}
//             paddingLeft={2}
//             marginRight={1}
//             marginTop={0.5}
//             fontWeight={900}
//             fontSize={fontStyle?.size}
//             fontFamily={fontStyle?.fontName}
//             // backgroundColor="red.300"
//           >
//             {item.jul}
//           </Text>
//           </View>
//   )
// }
