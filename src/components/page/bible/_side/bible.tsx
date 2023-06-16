import { Box, HStack, Text, VStack } from 'native-base';
import { useBaseStyle, useNativeNavigation, useSqlite, useSwrMutate } from '../../../../hooks';
import PageBar from '../../../section/pagebar';
import Advertisting from '../../../section/advertising';
import { api } from '../../../../api/define';
import { useDispatch, useSelector } from 'react-redux';
import { bookmark, godtubeBibleDB } from '../../../../utils';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ScrollView } from 'react-native-gesture-handler';
import { StyleProp, TextStyle, TouchableOpacity } from 'react-native';

export default function BibleSubPage() {
  const { color } = useBaseStyle();

  const [sqlNames, setSqlNames] = useState<string[]>(['bible_krv']);

  const chapterState = useSelector((state: combineType) => state.index) as indexStateType;

  const { route } = useNativeNavigation();

  const [textContent, setTextContent] = useState<{ index: number; content: string }[]>([]);

  const {
    data: imgData,
    isValidating,
    handleUpdateData,
  } = useSwrMutate({
    apiUrl: api.POST_MARKET_NATIVE_BIBLE,
    res: { jang: chapterState.JANG },
  });

  const scrollRef = useRef<ScrollView>(null);

  const { data: sqlData } = useSqlite({
    db: godtubeBibleDB,
    sqlName: sqlNames,
    columns: ['content'],
    dmlType: 'SELECT',
    conditionType: { WHERE: chapterState },
  });

  const { data: as } = useSqlite({
    db: bookmark,
    sqlName: 'book_mark',
    columns: ['*'],
    dmlType: 'SELECT',
    conditionType: { WHERE: chapterState },
  });

  const { data: insertObj } = useSqlite({
    db: bookmark,
    sqlName: 'book_mark',
    columns: ['book', 'jang', 'jul', 'is_time', 'color', 'language', 'title'],
    dmlType: 'INSERT',
    conditionType: {},
  });

  const onOffsetReset = () => {
    scrollRef.current && scrollRef.current.scrollTo({ y: 0, animated: false });
  };

  const onTextSelect = (index: number, content: string) => {
    const checked = textContent.find((data) => data.index === index);

    checked
      ? setTextContent((pre) => pre.filter((data) => data.index !== index))
      : setTextContent((pre) => pre.concat({ index, content }));
  };

  useEffect(() => {
    handleUpdateData({ jang: chapterState.JANG });
    setTextContent([]);
  }, [chapterState]);

  const onTextStyles = (index: number): StyleProp<TextStyle> => {
    const check = textContent.find((data) => data.index === index);
    if (check) {
      return {
        color: '#B23C0A',
        fontWeight: '700',
      };
    }
  };

  return (
    <>
      <ScrollView style={{ backgroundColor: color.white }} scrollEventThrottle={1} ref={scrollRef}>
        <Advertisting data={imgData} isValidating={isValidating} type="img" />

        <Box marginTop={4} marginLeft={3} w={'90%'}>
          <VStack>
            {!!sqlData &&
              sqlNames?.map((name) =>
                sqlData[name]?.map(
                  ({ content }: { [key: string]: string | number }, index: number) => (
                    <TouchableOpacity onPress={() => onTextSelect(index, content as string)}>
                      <HStack margin={1} key={`key_${index}`}>
                        <Text style={{ color: color.bible }} marginRight={1} fontWeight={900}>
                          {1 + index}
                        </Text>
                        <Text style={onTextStyles(index)}>{content}</Text>
                      </HStack>
                    </TouchableOpacity>
                  )
                )
              )}

            <PageBar onOffset={onOffsetReset} />
          </VStack>
        </Box>
      </ScrollView>
    </>
  );
}
