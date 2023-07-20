import { Text, View } from 'native-base';
import { shallowEqual, useDispatch, useSelector } from 'react-redux';
import { BibleNewDB, color, fetchSql } from '../../../../utils';
import { memo, useEffect, useState } from 'react';
import { TouchableOpacity } from 'react-native';
import {
  bibleSelectSlice,
  bibleTextSlice
} from '../../../../provider/redux/slice';
import FontAwesomeIcon from 'react-native-vector-icons/FontAwesome';
import ContainerFlatList from '../../../section/containerFlatList';
import Highlighter from 'react-native-highlight-words';
import { defaultStorage } from '../../../../utils/mmkv';
import { useIsFocused } from '@react-navigation/native';
import FloatingButton from '../../../section/floating';
import TrackPlayer from 'react-native-track-player';
import { useNativeNavigation } from '../../../../hooks';
import ConectionContainerFlatList from '../../../section/containerFlatList/connec';
/**
 *
 * @link 성경 화면
 *
 */
interface PropsType {
  jul: number;
  content: string;
}

function BibleConectionSubPage({ markData }: any) {
  const dispatch = useDispatch();
  const [data, setData] = useState<{ content: string; jul: number }[]>([]);

  //const { route } = useNativeNavigation();

  // const mapState = (state: combineType) => ({
  //   textState: state.bible as bibleTextType
  // });

  // const { textState } = useSelector(mapState, shallowEqual);

  const BOOK = defaultStorage.getNumber('bible_book_connec') ?? 1;
  const JANG = defaultStorage.getNumber('bible_jang_connec') ?? 1;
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

  // const onTextStyles = (jul: number): any => {
  //   const checked = textState.value.find((data: any) => data.jul === jul);
  //   if (checked) {
  //     return {
  //       color: '#B23C0A'
  //     };
  //   }
  //   return {
  //     color: fontStyle?.fontColor
  //   };
  // };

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
          style={{ marginLeft: 5 }}
          color={find?.color}
        />
      );
    } else {
      return <></>;
    }
  };

  return (
    <>
      <ConectionContainerFlatList
        style={{
          backgroundColor: fontStyle?.backgroundColor,
          paddingHorizontal: 2
        }}
        data={data}
        renderItem={({ item }) => (
          <ListItem
            item={item}
            fontStyle={fontStyle}
            onTextSelect={onTextSelect}
            onTextBgStyles={onTextBgStyles}
            changePage={{ BOOK, JANG }}
            components={<RenderBookmarkIcon jul={item.jul} />}
          />
        )}
        keyExtractor={(item, index) => item + index}
        showsVerticalScrollIndicator={false}
        showsHorizontalScrollIndicator={false}
      />
    </>
  );
}

export default memo(BibleConectionSubPage);

const ListItem = ({
  item,
  fontStyle,
  onTextSelect,
  onTextBgStyles,
  changePage,
  components
}: {
  item: PropsType;
  fontStyle: any;
  onTextSelect: any;
  onTextBgStyles: any;
  changePage: any;
  components: any;
}) => {
  const dispatch = useDispatch();
  const [active, setActive] = useState(false);

  useEffect(() => {
    setActive(false);
  }, [changePage.BOOK, changePage.JANG]);

  useEffect(() => {
    active && dispatch(bibleSelectSlice.actions.addJul([item.jul]));
    !active && dispatch(bibleSelectSlice.actions.deleteJul(item.jul));

    // ! 교체
    // onTextSelect(item.jul, item.content)
  }, [active]);

  return (
    <>
      <View
        style={{
          display: 'flex',
          flexDirection: 'row',
          paddingHorizontal: 6,
          paddingBottom: 10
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
        >
          {item.jul}
        </Text>

        <TouchableOpacity
          style={{
            marginLeft: 2,
            position: 'relative',
            flexGrow: 1,
            flexShrink: 1,
            flexBasis: '0%'
          }}
          onPress={() => setActive((pre) => !pre)}
        >
          <Highlighter
            highlightStyle={{ ...onTextBgStyles(item.jul) }}
            searchWords={[item.content]}
            textToHighlight={item.content}
            style={{
              padding: 4,
              marginRight: 2,
              color: active ? '#B23C0A' : fontStyle.fontColor,
              fontSize: fontStyle?.size,
              fontFamily: fontStyle?.fontName
            }}
          />
          {components}
        </TouchableOpacity>
      </View>
    </>
  );
};
