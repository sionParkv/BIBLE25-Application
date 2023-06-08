import { Box, HStack, Text, VStack } from 'native-base';
import { useBaseStyle, useSqlite, useSwrFetcher } from '../../../../hooks';
import PageBar from '../../../section/pagebar';
import Advertisting from '../../../section/advertising';
import { api } from '../../../../api/define';
import { useSelector } from 'react-redux';
import { godtubeBibleDB } from '../../../../utils';
import { useRef, useState } from 'react';
import { ScrollView } from 'react-native-gesture-handler';

export default function BibleSubPage() {
  const { color } = useBaseStyle();

  const { data: imgData } = useSwrFetcher({ apiUrl: api.GET_MARKET_URL });

  const [sqlNames, setSqlNames] = useState<string[]>(['bible_krv']);

  const chapterState = useSelector((state: combineType) => state.index) as indexStateType;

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

  return (
    <>
      <Advertisting data={imgData} type="img" />
      <ScrollView style={{ backgroundColor: color.white }} scrollEventThrottle={1} ref={scrollRef}>
        <Box marginTop={4} marginLeft={3} w={'90%'}>
          <VStack>
            {!!sqlData &&
              sqlNames.map((name) =>
                sqlData[name].map(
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
