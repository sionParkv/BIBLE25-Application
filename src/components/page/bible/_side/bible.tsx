import { Box, Button, HStack, Text, VStack, View } from 'native-base';
import { useBaseStyle, useSqlite } from '../../../../hooks';
import PageBar from '../../../section/pagebar';

import { useDispatch } from 'react-redux';
import { bibleSetting, defineSQL, godtubeBibleDB, godtubeBiblenewDB } from '../../../../utils';
import { memo, useEffect, useRef, useState } from 'react';
import { ScrollView } from 'react-native-gesture-handler';
import { StyleProp, TextStyle, TouchableOpacity } from 'react-native';
import { bibleTextSlice } from '../../../../provider/redux/slice';
import FontAwesomeIcon from 'react-native-vector-icons/FontAwesome';
import Sound from 'react-native-sound';
import { isEmpty } from 'lodash';

function BibleSubPage({ chapterState, textState, markData }: any) {
  const { color } = useBaseStyle();
  const dispatch = useDispatch();
  const scrollRef = useRef<ScrollView>(null);
  const [sqlNames, setSqlNames] = useState<string[]>(['bible_krv']);

  const [data, setData] = useState<{ content: string }[]>([]);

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

  /*   const { data: deleteObj } = useSqlite({
    db: bibleSetting,
    sqlName: 'bible_setting',
    columns: ['*'],
    dmlType: 'DELETE',
    conditionType: { WHERE: chapterState },
  }); */

  const onOffsetReset = () => {
    scrollRef.current && scrollRef.current.scrollTo({ y: 0, animated: false });
  };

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
      <ScrollView style={{ backgroundColor: color.white }} scrollEventThrottle={1} ref={scrollRef}>
        <Box marginTop={4} marginLeft={3} w={'90%'}>
          {/*    <Button onPress={Test}>as</Button> */}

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

            <PageBar onOffset={onOffsetReset} />
          </VStack>
        </Box>
      </ScrollView>
    </>
  );
}

export default memo(BibleSubPage);
