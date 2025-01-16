import { isEmpty } from "lodash";
import { Box, Button, Flex, Image, Modal, Text } from "native-base";
import { useCallback, useEffect, useState } from "react";
import { Dimensions, Linking, Pressable, TouchableOpacity } from "react-native";
import Carousel from "react-native-reanimated-carousel";
import { baseAxios } from "../../api";
import axios from "axios";
import ReactNativeIdfaAaid from "@sparkfabrik/react-native-idfa-aaid";

interface Props {
  data: any;
  isOpen: boolean;
  onCancel: () => void;
  onClose: () => void;
}

export default function ExitModal({ data, isOpen, onCancel, onClose }: Props) {
  const onPressImage = (id: number, link: string) => {
    baseAxios
      .patch(`https://bible25backend.givemeprice.co.kr/advertisement?id=${id}`)
      .then(() => {
        Linking.openURL(link);
        onClose();
      })
      .catch((err) => console.log(err));
  };

  const handleMoreButtonClick = () => {
    //! 쿠팡
    const moreUrl = "https://link.coupang.com/a/bBOdxK";
    Linking.openURL(moreUrl).catch((err) =>
      console.error("URL을 열 수 없습니다.", err)
    );
    //! 외주 광고
    // baseAxios
    //   .patch(
    //     https://bible25backend.givemeprice.co.kr/advertisement?id=${data[0].id}
    //   )
    //   .then(() => {
    //     Linking.openURL(data[0].link);
    //     onClose();
    //   })
    //   .catch((err) => console.log(err));
  };

  const renderItem = useCallback(
    ({ item }: { item: { image: string; link: string; id: number } }) => {
      const { id, link, image } = item;
      return (
        <Pressable key={image} onPress={() => onPressImage(id, link)}>
          <Image
            height={"100%"}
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

  const [adidData, setAdidData] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const adidInfo = await ReactNativeIdfaAaid.getAdvertisingInfo();
        const response = await axios.get(
          "https://bible25backend.givemeprice.co.kr/login/finduser",
          { params: { adid: adidInfo.id } }
        );

        setUserId(response.data.userId);
        setAdidData(response.data.adid);
      } catch (error) {
        console.error("비동기 호출 에러:", error);
      }
    })();
  }, []);

  const coupangLink = `https://doublebenefit.co.kr/static/stamp.html?mkey=1175&mckey=10676&adid=${adidData}&user_id=${userId}`;
  const phoneLink =
    "https://wish.phonetalk.kr/m/good.php?menu=view&p_code=1716298942&session=";

  const onPressCoupang = (link: string) => {
    Linking.openURL(link);
  };

  const windowWidth = Dimensions.get("window").width;
  const windowHeight = Dimensions.get("window").height;

  return (
    <>
      {!isEmpty(data) && isOpen && (
        <Modal
          isOpen={isOpen}
          onClose={onCancel}
          zIndex={20}
          paddingTop={"20px"}
          width={windowWidth}
          height={windowHeight}
        >
          <Pressable onPress={() => onPressCoupang(phoneLink)}>
            <Image
              w={windowWidth}
              h={"92px"}
              marginBottom={"25px"}
              resizeMode="stretch"
              source={require("../../assets/img/exitBottom.png")}
            />
          </Pressable>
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
            <Box>
              <TouchableOpacity>
                <Image
                  resizeMode="stretch"
                  source={{ uri: data.image }}
                  alt="이미지"
                />
              </TouchableOpacity>
            </Box>
            {/* <Box width={300} height={'60%'}>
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
              <Box width={300} height={'30%'}>
                <WebView
                  source={{
                    uri: 'https://ads-partners.coupang.com/widgets.html?id=779094&template=carousel&trackingCode=AF9183264&subId=&width=320&height=100&tsource='
                  }}
                />
              </Box>
            </Box> */}

            <Box bg={"#fff"} height={"50px"}>
              <Flex bg={"#fff"} flexDirection={"row"}>
                <Button
                  width={"50%"}
                  marginRight={"5px"}
                  borderRadius={0}
                  height={"50px"}
                  backgroundColor={"#f1f1f1"}
                  onPress={onClose}
                >
                  <Text color={"#323232"} fontWeight={"bold"}>
                    닫기
                  </Text>
                </Button>
                <Button
                  width={"50%"}
                  borderRadius={0}
                  height={"50px"}
                  backgroundColor={"#f1f1f1"}
                  onPress={handleMoreButtonClick}
                >
                  <Text color={"#323232"} fontWeight={"bold"}>
                    더보기
                  </Text>
                </Button>
              </Flex>
            </Box>
          </Modal.Content>
          <Pressable onPress={() => onPressCoupang(coupangLink)}>
            <Image
              source={require("../../assets/img/close_bot.png")}
              w={windowWidth}
              h={"92px"}
              marginTop={"70px"}
              resizeMode="stretch"
            />
          </Pressable>
        </Modal>
      )}
    </>
  );
}
