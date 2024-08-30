import axios from 'axios';
import { isEmpty } from 'lodash';
import { Box, Button, Image, Modal } from 'native-base';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Dimensions, Linking, Pressable, TouchableOpacity } from 'react-native';
import Carousel from 'react-native-reanimated-carousel';
import { baseAxios } from '../../api';
import { api } from '../../api/define';
import { useNativeNavigation } from '../../hooks';

interface Props {
  data: any;
  isOpen: boolean;
  onClose: () => void;
}

interface AdData {
  img_path: string;
  landing_url: string;
  id: string; // id 타입을 문자열로 변경
  impression_api: string;
  click_api: string;
}

export default function FirstModal({ data, isOpen, onClose }: Props) {
  const [error, setError] = useState(5);

  const windowWidth = Dimensions.get('window').width;
  const windowHight = Dimensions.get('window').height;

  const { navigation, route } = useNativeNavigation();
  const ref = useRef<any>(null);
  const [data2, setData2] = useState<AdData[]>([]);

  const onPressImage = (id: number, link: string) => {
    baseAxios
      .post(api.POST_BANNER_CLICK, { id })
      .catch((err) => console.log(err));
    onClose();
    navigation.navigate('WordScreen', {
      data: { uri: link, back: true }
    });
  };

  useEffect(() => {
    async function fetchData() {
      try {
        const response = await axios.get(
          `http://mtag.mman.kr/get_ad.mezzo/?e_version=2&a_publisher=1765&a_media=33376&a_section=808938&i_response_format=json&d_used_type=api`
        );

        const ads = response.data.adsinfo.ad;
        const errorCode = Number(response.data.adsinfo.error_code);

        if (errorCode === 0 && ads.length > 0) {
          const adData = ads.map((ad: any) => ({
            img_path: ad.img_path,
            click_api: ad.click_api,
            id: ad.cmp_no,
            impression_api: ad.impression_api,
            landing_url: ad.landing_url
          }));

          setError(errorCode);
          setData2(adData);
        } else {
          setError(errorCode);
          setData2([]); // 에러가 있거나 광고가 없으면 빈 배열로 설정
        }
      } catch (error) {
        console.error('Fetch Data Error:', error);
        setError(5); // 네트워크 오류 시 기본값으로 5 설정
        setData2([]);
      }
    }

    fetchData();
  }, []);

  useEffect(() => {
    async function fetchImpression() {
      if (data2.length > 0 && data2[0].impression_api) {
        try {
          await axios.get(data2[0].impression_api);
        } catch (error) {
          console.error('Impression API Error:', error);
        }
      }
    }

    fetchImpression();
  }, [data2]);

  const clickApi = async () => {
    try {
      await axios.get(data2[0].click_api);
      Linking.openURL(data2[0].click_api);
    } catch (error) {
      console.error('Error in clickApi:', error);
    }
  };

  const renderItem = useCallback(
    ({ item }: { item: { image: string; link: string; id: number } }) => {
      const { id, link, image } = item;
      return (
        <Pressable key={image} onPress={() => onPressImage(id, link)}>
          <Image
            height={'100%'}
            width={300}
            resizeMode="stretch"
            source={{ uri: image }}
            alt={link}
          />
        </Pressable>
      );
    },
    []
  );

  useEffect(() => {
    console.log(ref.current?.offsetWidth, '#########################');
  }, [ref]);

  return (
    <>
      {!isEmpty(data) && isOpen && (
        <Modal isOpen={isOpen} onClose={onClose} zIndex={20}>
          <Modal.Content height={500} width={300}>
            <Carousel
              loop
              width={300}
              style={{ flex: 1 }}
              autoPlay={true}
              autoPlayInterval={5000}
              data={data}
              scrollAnimationDuration={490}
              renderItem={renderItem}
            />
            {error !== 0 ? (
              <></>
            ) : (
              <Box height={'90px'}>
                {data2 && data2.length > 0 && (
                  <TouchableOpacity onPress={clickApi}>
                    <Image
                      height={'100%'}
                      resizeMode="stretch"
                      source={{ uri: data2[0].img_path }}
                      alt={data2[0].click_api}
                    />
                  </TouchableOpacity>
                )}
              </Box>
            )}
            {/* </View> */}
            <Box bg={'#ffff'} height={'50px'}>
              <Button
                borderRadius={0}
                height={'50px'}
                backgroundColor={'#2AC1BC'}
                onPress={onClose}
              >
                닫기
              </Button>
            </Box>
          </Modal.Content>
        </Modal>
      )}
    </>
  );
}
