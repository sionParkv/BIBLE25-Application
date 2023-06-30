import { Box, HStack, Text, VStack } from 'native-base';
import { useBaseStyle } from '../../../../hooks';
import PageBar from '../../../section/pagebar';
import Advertisting from '../../../section/advertising';
import { useDispatch, useSelector } from 'react-redux';
import { BibleNewDB, fetchSql } from '../../../../utils';
import { memo, useEffect, useState } from 'react';
import { TouchableOpacity } from 'react-native';
import { bibleTextSlice } from '../../../../provider/redux/slice';
import FontAwesomeIcon from 'react-native-vector-icons/FontAwesome';
/**
 *
 * 성경 화면
 *
 */

function BibleSubPage({ BOOK, JANG, markData }: any) {
  const { color } = useBaseStyle();
  const dispatch = useDispatch();
  const [sqlNames, setSqlNames] = useState<string[]>(['krv']);
  const [data, setData] = useState<{ content: string; jul: number }[]>([]);

  const mapState = (state: combineType) => ({
    /* advertState: state.advert as advertType, */
    textState: state.bible as bibleTextType,
    fontState: state.biblefont as fontStateType
  });

  const { /*  advertState, */ textState, fontState } = useSelector(mapState);

  useEffect(() => {
    const dataSelectSql = `SELECT content, jul FROM bible_${BOOK} WHERE type in(${sqlNames
      .map((val) => (val = "'" + val + "'"))
      .join(',')})  and jang =${JANG} order by jul ASC`;

    fetchSql(BibleNewDB, dataSelectSql, []).then((res: any) => {
      setData(res);
    });
  }, [BOOK, JANG]);

  const onTextSelect = (jul: number, content: string) => {
    dispatch(bibleTextSlice.actions.innerData({ jul, content }));
  };

  const onTextStyles = (jul: number): any => {
    const checked = textState.value.find((data: any) => data.jul === jul);
    if (checked) {
      return {
        color: '#B23C0A',
        fontWeight: '700'
      };
    }
    return {};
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

  return (
    <>
      {/*  <Advertisting data={advertState[JANG - 1] as any} isValidating={false} type="img" /> */}

      <Box
        marginTop={4}
        marginLeft={3}
        w={'90%'}
        backgroundColor={fontState.backgroundColor}
      >
        <VStack>
          {data.map(({ content, jul }: any, index: number) => (
            <TouchableOpacity
              key={`biblekey_${index}`}
              onPress={() => onTextSelect(jul, content)}
            >
              <HStack margin={1}>
                <Text
                  style={{ color: color.bible }}
                  marginRight={1}
                  fontWeight={900}
                >
                  {jul}
                </Text>

                <Text
                  fontFamily={fontState.fontName}
                  fontSize={fontState.size}
                  color={fontState.fontColor}
                  style={{
                    ...onTextStyles(jul),
                    ...onTextBgStyles(jul)
                  }}
                >
                  {content}
                </Text>
                <RenderBookmarkIcon jul={jul} />
              </HStack>
            </TouchableOpacity>
          ))}
          <PageBar />
        </VStack>
      </Box>
    </>
  );
}

export default memo(BibleSubPage);
