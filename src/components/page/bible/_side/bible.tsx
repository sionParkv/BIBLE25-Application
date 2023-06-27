import {
  Box,
  Center,
  HStack,
  Skeleton,
  Spinner,
  Text,
  VStack
} from 'native-base';
import {
  useBaseStyle,
  useNativeNavigation,
  useSqlite
} from '../../../../hooks';
import PageBar from '../../../section/pagebar';

import { useDispatch, useSelector } from 'react-redux';
import {
  BibleNewDB,
  bibleSetting,
  defineSQL,
  fetchSql,
  godtubeBibleDB
} from '../../../../utils';
import { memo, useEffect, useRef, useState } from 'react';
import { TouchableOpacity } from 'react-native';
import { bibleTextSlice } from '../../../../provider/redux/slice';
import FontAwesomeIcon from 'react-native-vector-icons/FontAwesome';

function BibleSubPage({ chapterState, markData }: any) {
  const { color } = useBaseStyle();
  const dispatch = useDispatch();
  const [sqlNames, setSqlNames] = useState<string[]>(['krv']);

  const { BOOK, JANG } = chapterState;
  const [data, setData] = useState<{ content: string }[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const textState = useSelector(
    (state: combineType) => state.bible
  ) as bibleTextType;

  useEffect(() => {
    const dataSelectSql = `${defineSQL(
      ['content', 'jul'],
      'SELECT',
      `bible_${BOOK}`,
      {
        WHERE: { type: '?', JANG: '?' }
      }
    )}`;
    //setIsLoading(false);
    fetchSql(BibleNewDB, dataSelectSql, [sqlNames, JANG]).then((res: any) => {
      setData(res);
      // setIsLoading(true);
    });
  }, [chapterState]);

  const onTextSelect = (index: number, content: string) => {
    dispatch(bibleTextSlice.actions.innerData({ index, content }));
  };

  const onTextStyles = (index: number): any => {
    const checked = textState.value.find(
      (data: any) => data.index === index + 1
    );
    if (checked) {
      return {
        color: '#B23C0A',
        fontWeight: '700'
      };
    }
    return {};
  };

  const onTextBgStyles = (index: number): any => {
    const find = markData.find(
      (data: any) => data.jul - 1 === index && data.type === 2
    );
    if (find) {
      return { backgroundColor: find.color };
    } else {
      return {};
    }
  };

  const RenderBookmarkIcon = ({ index }: { index: number }) => {
    const find = markData.find(
      (data: any) => data.jul === index + 1 && data.type === 1
    );
    if (find) {
      return (
        <FontAwesomeIcon
          name="bookmark"
          style={{ marginLeft: 2 }}
          color={find.color}
        />
      );
    } else {
      return <></>;
    }
  };

  const Example = () => {
    return (
      <Center w="100%">
        <VStack
          w="100%"
          space={8}
          overflow="hidden"
          rounded="md"
          _dark={{
            borderColor: 'coolGray.500'
          }}
          _light={{
            borderColor: 'coolGray.200'
          }}
        >
          <Spinner size="lg" color={color.bible} />
        </VStack>
      </Center>
    );
  };

  return (
    <>
      <Box marginTop={4} marginLeft={3} w={'90%'}>
        <VStack>
          {!isLoading ? (
            <Example />
          ) : (
            data.map(
              (
                { content }: { [key: string]: string | number },
                index: number
              ) => (
                <TouchableOpacity
                  key={content}
                  onPress={() => onTextSelect(index + 1, content as string)}
                >
                  <HStack margin={1}>
                    <Text
                      style={{ color: color.bible }}
                      marginRight={1}
                      fontWeight={900}
                    >
                      {1 + index}
                    </Text>

                    <Text
                      style={{
                        ...onTextStyles(index),
                        ...onTextBgStyles(index),
                        display: 'flex'
                      }}
                    >
                      {String(content).trim()}
                    </Text>

                    <RenderBookmarkIcon index={index} />
                  </HStack>
                </TouchableOpacity>
              )
            )
          )}

          <PageBar />
        </VStack>
      </Box>
    </>
  );
}

export default memo(BibleSubPage);
