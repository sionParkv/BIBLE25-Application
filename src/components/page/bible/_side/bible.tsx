import { Box, HStack, ScrollView, Text, VStack } from 'native-base';
import { useBaseStyle, useSwrFetcher } from '../../../../hooks';
import PageBar from '../../../section/pagebar';
import Advertisting from '../../../section/advertising';
import { api } from '../../../../api/define';
const datas = [
  '태초에 하나님이 천지를 창조하시니라',
  '땅이 혼돈하고 공허하며 흑암이 깊음 위에 있고 하나님의 영은 수면 위에 운행하시니라',
  '하나님이 이르시되 빛이 있으라 하시니 빛이 있었고',
  '빛이 하나님이 보시기에 좋았더라 하나님이 빛과 어둠을 나누사',
  '하나님이 빛을 낮이라 부르시고 어둠을 밤이라 부르시니라 저녁이 되고 아침이 되니 이는 첫째 날이니라',
  '하나님이 이르시되 물 가운데에 궁창이 있어 물과 물로 나뉘라 하시고',
  '하나님이 궁창을 만드사 궁창 아래의 물과 궁창 위의 물로 나뉘게 하시니 그대로 되니라',
  '하나님이 궁창을 하늘이라 부르시니라 저녁이 되고 아침이 되니 이는 둘째 날이니라',
  '하나님이 이르시되 천하의 물이 한 곳으로 모이고 뭍이 드러나라 하시니 그대로 되니라',
];
export default function BibleSubPage() {
  const { color } = useBaseStyle();
  const { data } = useSwrFetcher({ apiUrl: api.GET_MARKET_URL });

  return (
    <>
      <Advertisting data={data} type="img" />
      <ScrollView bg={color.white}>
        <Box>
          <VStack>
            {datas.map((data, index) => (
              <HStack margin={1} key={data}>
                <Text style={{ color: color.bible }} marginRight={1} fontWeight={900}>
                  {index + 1}
                </Text>
                <Text fontWeight={400}>{data}</Text>
              </HStack>
            ))}
            <PageBar />
          </VStack>
        </Box>
      </ScrollView>
    </>
  );
}
