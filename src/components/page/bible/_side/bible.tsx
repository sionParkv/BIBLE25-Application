import { Box, Button, HStack, Text, VStack, View } from 'native-base';
import { useBaseStyle, useNativeNavigation, useSqlite } from '../../../../hooks';
import PageBar from '../../../section/pagebar';

import { useDispatch, useSelector } from 'react-redux';
import { bibleSetting, defineSQL, godtubeBibleDB } from '../../../../utils';
import { memo, useEffect, useRef, useState } from 'react';
import { ScrollView } from 'react-native-gesture-handler';
import { StyleProp, TextStyle, TouchableOpacity } from 'react-native';
import { bibleTextSlice } from '../../../../provider/redux/slice';
import FontAwesomeIcon from 'react-native-vector-icons/FontAwesome';
import { isEmpty } from 'lodash';

function BibleSubPage({ chapterState, markData }: any) {
  const { color } = useBaseStyle();
  const dispatch = useDispatch();
  const [sqlNames, setSqlNames] = useState<string[]>(['bible_krv']);

  console.log(chapterState, markData);
  const [data, setData] = useState<{ content: string }[]>([]);

  const textState = useSelector((state: combineType) => state.bible) as bibleTextType;

  useEffect(() => {
    const dataSelectSql = `${defineSQL(['content', 'jul'], 'SELECT', 'bible_nkrv', {
      WHERE: chapterState,
    })}`;

    godtubeBibleDB.transaction((tx) => {
      tx.executeSql(dataSelectSql, [], (_, results) => {
        setData(results.rows.raw());
      });
    });
  }, [chapterState]);

  const onTextSelect = (index: number, content: string) => {
    dispatch(bibleTextSlice.actions.innerData({ index, content }));
  };
  const onTextStyles = (index: number): any => {
    const checked = textState.value.find((data: any) => data.index === index + 1);
    if (checked) {
      return {
        color: '#B23C0A',
        fontWeight: '700',
      };
    }
    return {};
  };
  const onTextBgStyles = (index: number): any => {
    const find = markData.find((data: any) => data.jul - 1 === index && data.type === 2);
    if (find) {
      return { backgroundColor: find.color };
    } else {
      return {};
    }
  };

  const RenderBookmarkIcon = ({ index }: { index: number }) => {
    const find = markData.find((data: any) => data.jul === index + 1 && data.type === 1);
    if (find) {
      return <FontAwesomeIcon name="bookmark" style={{ marginLeft: 2 }} color={find.color} />;
    } else {
      return <></>;
    }
  };
  /*   const Test = () => {
    deleteObj.objcet.db.executeSql(deleteObj.sql, []);
    dispatch(bibleTextSlice.actions.reset());
  };
 */
  return (
    <>
      <Box marginTop={4} marginLeft={3} w={'90%'}>
        <VStack>
          {!isEmpty(data) &&
            data.map(({ content }: { [key: string]: string | number }, index: number) => (
              <TouchableOpacity
                key={`key_${index}`}
                onPress={() => onTextSelect(index + 1, content as string)}
              >
                <HStack margin={1}>
                  <Text style={{ color: color.bible }} marginRight={1} fontWeight={900}>
                    {1 + index}
                  </Text>

                  <Text
                    style={{
                      ...onTextStyles(index),
                      ...onTextBgStyles(index),
                      display: 'flex',
                    }}
                  >
                    {String(content).trim()}
                  </Text>

                  <RenderBookmarkIcon index={index} />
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
