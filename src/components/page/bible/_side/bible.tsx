import { Box, Button, HStack, Text, VStack } from 'native-base';
import { useBaseStyle, useSqlite } from '../../../../hooks';
import PageBar from '../../../section/pagebar';

import { useDispatch } from 'react-redux';
import { bibleSetting, godtubeBibleDB } from '../../../../utils';
import { memo, useEffect, useRef } from 'react';
import { ScrollView } from 'react-native-gesture-handler';
import { StyleProp, TextStyle, TouchableOpacity } from 'react-native';
import { bibleTextSlice } from '../../../../provider/redux/slice';
import FontAwesomeIcon from 'react-native-vector-icons/FontAwesome';

function BibleSubPage({ sqlNames, textState, chapterState, markData, onTrigger, route }: any) {
  const { color } = useBaseStyle();
  const dispatch = useDispatch();

  const scrollRef = useRef<ScrollView>(null);
  const { data: sqlData, onTrigger: onBibleTrigger } = useSqlite({
    db: godtubeBibleDB,
    sqlName: sqlNames,
    columns: ['content'],
    dmlType: 'SELECT',
    conditionType: { WHERE: chapterState },
  });
  const { data: deleteObj } = useSqlite({
    db: bibleSetting,
    sqlName: 'bible_setting',
    columns: ['*'],
    dmlType: 'DELETE',
    conditionType: { WHERE: chapterState },
  });

  const onOffsetReset = () => {
    scrollRef.current && scrollRef.current.scrollTo({ y: 0, animated: false });
  };

  const onTextSelect = (index: number, content: string) => {
    dispatch(bibleTextSlice.actions.innerData({ index, content }));
  };

  const onTextStyles = (index: number): StyleProp<TextStyle> => {
    const checked = textState.value.find((data: any) => data.index === index + 1);

    const find = markData.find((data: any) => data.jul === index && data.type === 2);

    if (checked) {
      return {
        color: '#B23C0A',
        fontWeight: '700',
      };
    } else if (find) {
      return { backgroundColor: find.color };
    }
    return {};
  };

  const RenderBookmarkIcon = ({ index }: { index: number }) => {
    const find = markData.find((data: any) => data.jul === index + 1 && data.type === 1);
    if (find) {
      return <FontAwesomeIcon name="bookmark" style={{ marginLeft: 2 }} color={find.color} />;
    } else {
      return <></>;
    }
  };

  const Test = () => {
    deleteObj.objcet.db.executeSql(deleteObj.sql, []);
    dispatch(bibleTextSlice.actions.reset());
    onTrigger();
  };

  useEffect(() => {
    const { params } = route;
    params.count &&
      (() => {
        onTrigger();
        onBibleTrigger();
      })();
  }, [route]);

  return (
    <>
      <ScrollView style={{ backgroundColor: color.white }} scrollEventThrottle={1} ref={scrollRef}>
        <Button onPress={Test}>asas</Button>
        <Box marginTop={4} marginLeft={3} w={'90%'}>
          <VStack>
            {!!sqlData &&
              sqlNames?.map((name: any) =>
                sqlData[name]?.map(
                  ({ content }: { [key: string]: string | number }, index: number) => (
                    <TouchableOpacity onPress={() => onTextSelect(index + 1, content as string)}>
                      <HStack margin={1} key={`key_${content}`}>
                        <Text style={{ color: color.bible }} marginRight={1} fontWeight={900}>
                          {1 + index}
                        </Text>
                        <Text style={onTextStyles(index)}>
                          {content}
                          <RenderBookmarkIcon index={index} />
                        </Text>
                      </HStack>
                    </TouchableOpacity>
                  )
                )
              )}

            <PageBar
              onOffset={onOffsetReset}
              onTrigger={() => {
                onTrigger();
                onBibleTrigger();
              }}
            />
          </VStack>
        </Box>
      </ScrollView>
    </>
  );
}

export default memo(BibleSubPage);
