import axios from 'axios';
import { Box, Button, Flex, Image, Modal, Text } from 'native-base';
import { useEffect, useState } from 'react';
import { Linking, TouchableOpacity } from 'react-native';
import WebView from 'react-native-webview';

interface Props {
  isOpen: boolean;
  onCancel: () => void;
  onClose: () => void;
}

interface AdData {
  img_path: string;
  landing_url: string;
  id: string; // id 타입을 문자열로 변경
  impression_api: string;
  click_api: string;
}

export default function ExitModal({ isOpen, onCancel, onClose }: Props) {
  const [error, setError] = useState(5);
  const [data, setData] = useState<AdData[]>([]);

  const handleMoreButtonClick = () => {
    const moreUrl = 'https://link.coupang.com/a/bBOdxK';
    Linking.openURL(moreUrl).catch((err) =>
      console.error('URL을 열 수 없습니다.', err)
    );
  };

  useEffect(() => {
    async function fetchData() {
      try {
        const response = await axios.get(
          `https://mtag.mman.kr/get_ad.mezzo/?e_version=2&a_publisher=1765&a_media=33376&a_section=809271&i_response_format=json&d_used_type=api`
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
          setData(adData);
        } else {
          setError(errorCode);
          setData([]); // 에러가 있거나 광고가 없으면 빈 배열로 설정
        }
      } catch (error) {
        console.error('Fetch Data Error:', error);
        setError(5); // 네트워크 오류 시 기본값으로 5 설정
        setData([]);
      }
    }

    fetchData();
  }, []);

  useEffect(() => {
    async function fetchImpression() {
      if (data.length > 0 && data[0].impression_api) {
        try {
          await axios.get(data[0].impression_api);
        } catch (error) {
          console.error('Impression API Error:', error);
        }
      }
    }

    fetchImpression();
  }, [data]);

  const clickApi = async () => {
    try {
      await axios.get(data[0].click_api);
      Linking.openURL(data[0].click_api);
    } catch (error) {
      console.error('Error in clickApi:', error);
    }
  };

  return (
    <>
      <Modal isOpen={isOpen} onClose={onCancel} zIndex={20}>
        <Modal.Content height={500} width={300}>
          {error !== 0 ? (
            <Box width={300} height={'60%'}>
              <Box width={300} height={'50%'}>
                <WebView
                  source={{
                    uri: 'https://ads-partners.coupang.com/widgets.html?id=779092&template=carousel&trackingCode=AF9183264&subId=&width=320&height=100&tsource='
                  }}
                />
              </Box>
              <Box width={300} height={'50%'}>
                <WebView
                  source={{
                    uri: 'https://ads-partners.coupang.com/widgets.html?id=779093&template=carousel&trackingCode=AF9183264&subId=&width=320&height=100&tsource='
                  }}
                />
              </Box>
            </Box>
          ) : (
            <Box height={'60%'} width={300}>
              {data && data.length > 0 && (
                <TouchableOpacity onPress={clickApi}>
                  <Image
                    height={'100%'}
                    width={300}
                    resizeMode="stretch"
                    source={{ uri: data[0].img_path }}
                    alt={data[0].click_api}
                  />
                </TouchableOpacity>
              )}
            </Box>
          )}

          <Box width={300} height={'30%'}>
            <WebView
              source={{
                uri: 'https://ads-partners.coupang.com/widgets.html?id=779094&template=carousel&trackingCode=AF9183264&subId=&width=320&height=100&tsource='
              }}
            />
          </Box>
          <Box bg={'#fff'} height={'10%'}>
            <Flex gap={'5px'} bg={'#fff'} flexDirection={'row'}>
              <Button
                width={'50%'}
                borderRadius={0}
                height={'100%'}
                backgroundColor={'#f1f1f1'}
                onPress={onClose}
              >
                <Text color={'#323232'} fontWeight={'bold'}>
                  닫기
                </Text>
              </Button>
              <Button
                width={'50%'}
                borderRadius={0}
                height={'100%'}
                backgroundColor={'#f1f1f1'}
                onPress={handleMoreButtonClick}
              >
                <Text color={'#323232'} fontWeight={'bold'}>
                  더보기
                </Text>
              </Button>
            </Flex>
          </Box>
        </Modal.Content>
      </Modal>
    </>
  );
}
