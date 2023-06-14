import { Box, HStack, Text, VStack } from 'native-base';
import { useBaseStyle, useNativeNavigation, useSqlite, useSwrMutate } from '../../../../hooks';
import PageBar from '../../../section/pagebar';
import Advertisting from '../../../section/advertising';
import { api } from '../../../../api/define';
import { useDispatch, useSelector } from 'react-redux';
import { godtubeBibleDB } from '../../../../utils';
import { useEffect, useRef, useState } from 'react';
import { ScrollView } from 'react-native-gesture-handler';
import { indexSlice } from '../../../../provider/redux/slice';

export default function BibleSubPage() {
  const { color } = useBaseStyle();

  const [sqlNames, setSqlNames] = useState<string[]>(['bible_krv']);

  const chapterState = useSelector((state: combineType) => state.index) as indexStateType;

  const { route } = useNativeNavigation();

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

  const onOffsetReset = () => {
    scrollRef.current && scrollRef.current.scrollTo({ y: 0, animated: false });
  };

  useEffect(() => {
    handleUpdateData({ jang: chapterState.JANG });
  }, [chapterState.JANG]);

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
                    <HStack margin={1} key={`key_${index}`}>
                      <Text style={{ color: color.bible }} marginRight={1} fontWeight={900}>
                        {1 + index}
                      </Text>
                      <Text fontWeight={400}>{content}</Text>
                    </HStack>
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
