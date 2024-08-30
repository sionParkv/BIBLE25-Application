import axios from 'axios';
import { Box, Image, Pressable, Skeleton } from 'native-base';
import { memo, useCallback, useEffect, useState } from 'react';
import {
  Dimensions,
  Linking,
  StyleProp,
  TouchableOpacity,
  ViewStyle
} from 'react-native';
import Carousel from 'react-native-reanimated-carousel';
import { api } from '../../../api/define';
import { useGetSwr, useNativeNavigation } from '../../../hooks';

interface Props {
  default: any;
  type: 'slider' | 'img';
  name: string;
  isValidating: boolean;
  data?: AdvertistingDataType & {
    id: number;
    image: string;
    link: string;
    title: string;
  };
  style?: StyleProp<ViewStyle>;
}

interface AdData {
  img_path: string;
  landing_url: string;
  id: string;
  impression_api: string;
  click_api: string;
  image: string;
  link: string;
}

function Advertising({
  type,
  isValidating,
  style,
  name,
  default: { lat, lon, jang }
}: Props) {
  const [data2, setData2] = useState<AdData[]>([]);
  const windowWidth = Dimensions.get('window').width;

  const { data, isLoading, mutate } = useGetSwr(api.POST_BANNER_CLICK, {
    type: name,
    lat: lat,
    lon: lon,
    jang: jang
  });

  useEffect(() => {
    async function fetchData() {
      try {
        const response = await axios.get(
          `http://mtag.mman.kr/get_ad.mezzo/?e_version=2&a_publisher=1765&a_media=33376&a_section=808938&i_response_format=json&d_used_type=api`
        );

        const ads = response.data.adsinfo.ad;
        const error = Number(response.data.adsinfo.error_code);

        // error_code가 0일 경우에 대한 처리
        if (error === 0 && ads.length > 0) {
          const adData = ads.map((ad: any) => ({
            img_path: ad.img_path,
            click_api: ad.click_api,
            id: ad.cmp_no,
            impression_api: ad.impression_api,
            landing_url: ad.landing_url
          }));

          setData2(adData);
        } else {
          // error가 0이 아닐 때 또는 광고가 없을 때의 처리
          const adData = data.map((ad: any) => ({
            img_path: ad.image,
            click_api: ad.link,
            id: ad.id
          }));

          setData2(adData);
        }
      } catch (error) {
        console.error('Fetch Data Error:', error);
      }
    }
    fetchData();
    mutate(name);
  }, [jang]);

  const { navigation, route } = useNativeNavigation();

  useEffect(() => {
    async function fetchImpression() {
      if (data2[0].impression_api) {
        try {
          await axios.get(data2[0].impression_api);
        } catch (error) {
          console.error(error);
        }
      } else {
        return;
      }
    }
    fetchImpression();
  }, [data2]);

  // const CallOpenUrl = (id: number, url: string) => {
  //   baseAxios({
  //     method: 'PATCH',
  //     url: api.POST_BANNER_CLICK,
  //     params: { id }
  //   }).catch((err) => console.log(err));
  //   Linking.openURL(url);
  // };

  const clickApi = async () => {
    try {
      await axios.get(data2[0].click_api);
      Linking.openURL(data2[0].click_api);
    } catch (error) {
      console.error('Error in clickApi:', error);
    }
  };

  const renderItem = useCallback(
    ({ item }: { item: AdData }) => {
      const { id, click_api, img_path } = item;
      return (
        <Pressable key={id} onPress={clickApi}>
          <Image
            w={windowWidth}
            h={'80px'}
            resizeMode="stretch"
            source={{ uri: img_path }}
            alt={click_api}
          />
        </Pressable>
      );
    },
    [windowWidth]
  );

  if (isLoading) {
    return <></>;
  }

  return (
    <Box alignItems="center" style={style}>
      {data2 && data2.length > 0 && (
        <>
          {type === 'img' && !isValidating ? (
            <TouchableOpacity onPress={clickApi}>
              <Image
                w={windowWidth}
                h={'92px'}
                resizeMode="stretch"
                alt="advertising"
                source={{ uri: data2[0].img_path }}
              />
            </TouchableOpacity>
          ) : (
            <Skeleton h={'80px'} startColor="coolGray.200" />
          )}
          {type === 'slider' && (
            <Carousel
              loop
              width={windowWidth}
              height={80}
              autoPlay={true}
              autoPlayInterval={5000}
              data={data2}
              scrollAnimationDuration={490}
              renderItem={renderItem}
            />
          )}
        </>
      )}
    </Box>
  );
}
export default memo(Advertising);
