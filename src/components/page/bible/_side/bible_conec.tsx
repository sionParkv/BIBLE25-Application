import { Box, Text, View } from 'native-base';
import { shallowEqual, useDispatch, useSelector } from 'react-redux';
import { BibleNewDB, color, fetchSql, opacity } from '../../../../utils';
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
/**
 *
 * @link 성경 화면
 *
 */
interface PropsType {
  jul: number;
  content: string;
}

//const sqlQuery = `SELECT jul,  FROM bible_1 WHERE jang = ${jang} jul in (1, 2) order by jul ;  //북장에서 북마크 형광펜 둘다 가져오기
//const sqlQuery = `SELECT jul, title, color, bible FROM bible_setting WHERE type in (1, 2) and book =${book} and jang = ${jang};`;  //북장에서 북마크 형광펜 둘다 가져오기
// const getBibleSettingData = ({ book, jang, type }: { book: number, jang: number, type: number }) => {
//   const sqlQuery = `SELECT jul, bjible, title, color, datetime FROM bible_setting WHERE type = ${type} and book =${book} and jang = ${jang};`;  // 북장에서 타입에 따른 데이터만 가져오기

//   try {
//     fetchSql(bibleSetting, sqlQuery, [], 0).then(async (res) => {
//       const { jul, bible, title, color, datetime } = res;

//     })
//   } catch (err) {
//     console.log(err);
//   }
// }

function organizeData(res?: any) {
  const result = [];

  for (let i = 0; i < res.length; i++) {
    const sameJul = res.filter((item: any) => item.jul === i + 1);
    if (sameJul.length === 0) { continue; }
    result.push(sameJul);
  }
  return result;
}

function BibleConectionSubPage({ markData, ...props }: any) {
  const { BOOK, JANG } = props
  // !! 필 x
  const dispatch = useDispatch();
  const [data, setData] = useState<{ content: string; jul: number }[]>([]);

  //! 필함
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
        setData(organizeData(res));
      });
    }
    return () => { };
  }, [BOOK, JANG, TrackPlayer, isFocused]);

  // ! 수정
  const onTextBgStyles = (jul: number): any => {
    if (Array.isArray(markData)) {
      const find = markData?.find(
        (data: any) => data.jul === jul && data.type === 2
      );
      const hex = find?.color?.replace('#', '');

      const r = parseInt(hex?.substring(0, 2), 16) ?? 0;
      const g = parseInt(hex?.substring(2, 4), 16) ?? 0;
      const b = parseInt(hex?.substring(4, 6), 16) ?? 0;

      const rgbColor = `rgba(${r},${g},${b},0.4)`;

      if (!find) {
        return {};
      }
      return { backgroundColor: rgbColor };
    } else {
      return {};
    }
  };

  // ! 교체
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
          size={20}
          name="bookmark"
          color={find?.color}
          style={{ lineHeight: -10 }}
        />
      );
    } else {
      return <></>;
    }
  };

  return (
    <>
      <ContainerFlatList
        style={{
          backgroundColor: fontStyle?.backgroundColor,
          paddingHorizontal: 2
        }}
        data={data}
        renderItem={({ item }) => (
          <ListItem
            item={item}
            fontStyle={fontStyle}
            // onTextSelect={onTextSelect}
            onTextBgStyles={onTextBgStyles}
            changePage={{ BOOK, JANG }}
            components={<RenderBookmarkIcon jul={item[0].jul} />}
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

//! 절 정보 밖으로 뺌
const ListItem = ({
  item,
  fontStyle,
  onTextBgStyles,
  changePage,
  components
}: {
  item: PropsType[];
  fontStyle: any;
  onTextBgStyles: any;
  changePage: any;
  components: any;
}) => {
  const dispatch = useDispatch();
  const [active, setActive] = useState(false);
  const reset = useSelector(
    (state: any) => state.bibleMenu.reset,
    (left, right) => left.reset !== right.reset
  );

  useEffect(() => {
    setActive(false);
  }, [changePage.BOOK, changePage.JANG, reset]);

  useEffect(() => {
    active && dispatch(bibleSelectSlice.actions.addJul([item[0].jul]));
    !active && dispatch(bibleSelectSlice.actions.deleteJul(item[0].jul));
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
          // flexWrap: 'nowrap',
          // width: '95%',
          // justifyContent: 'center',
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
          {item[0].jul}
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
          <Text>
            <Highlighter
              highlightStyle={{ ...onTextBgStyles(item[0].jul) }}
              searchWords={item.map(({ content }) => content.trim())}
              textToHighlight={`${item.map(
                ({ content }, d) => d === 0 ? content : `\n${content}`
              ).join('')}`}
              style={{
                /*  padding: 5,
                marginRight: 2, */
                color: active ? '#B23C0A' : fontStyle.fontColor,
                lineHeight: 28,
                fontSize: fontStyle?.size,
                fontFamily: fontStyle?.fontName
              }}
            />
            {components}
          </Text>
        </TouchableOpacity>
      </View>

      {/*    <Text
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
        </Text> */}
    </>
  );
};
