import { isEmpty } from "lodash";
import { Box, Button, Image, Modal, Text } from "native-base";
import { useCallback, useEffect, useRef, useState } from "react";
import { Dimensions, Pressable, TouchableOpacity, Linking } from "react-native";
import Carousel from "react-native-reanimated-carousel";
import { baseAxios } from "../../api";
import { useNativeNavigation } from "../../hooks";
import ReactNativeIdfaAaid from "@sparkfabrik/react-native-idfa-aaid";
import axios from "axios";

interface Props {
  data: any;
  isOpen: boolean;
  onClose: () => void;
}

export default function FirstModal({ data, isOpen, onClose }: Props) {
  const { navigation, route } = useNativeNavigation();
  const ref = useRef<any>(null);

  const onPressImage = (id: number, link: string) => {
    baseAxios
      .patch(`https://bible25backend.givemeprice.co.kr/advertisement?id=${id}`)
      .catch((err) => console.log(err));
    onClose();
    navigation.navigate("WordScreen", {
      data: { uri: link, back: true },
    });
  };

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
  const imageHeight = windowWidth * (250 / 300);

  const renderItem = useCallback(
    ({ item }: { item: { image: string; link: string; id: number } }) => {
      const { id, link, image } = item;
      return (
        <Pressable key={image} onPress={() => onPressImage(id, link)}>
          <Image
            width={windowWidth - 20}
            height={imageHeight}
            resizeMode="contain"
            source={{ uri: image }}
            alt={link}
          />
        </Pressable>
      );
    },
    []
  );

  useEffect(() => {
    console.log(ref.current?.offsetWidth, "#########################");
  }, [ref]);

  return (
    <>
      {!isEmpty(data) && isOpen && (
        <Modal
          isOpen={isOpen}
          onClose={onClose}
          zIndex={20}
          borderTopLeftRadius={50}
          borderTopRightRadius={50}
          marginTop={"90%"}
          paddingBottom={"50%"}
          backgroundColor={"#fff"}
          width={windowWidth}
          height={windowHeight}
        >
          <Modal.Content height={imageHeight - 10} width={windowWidth - 20}>
            <Carousel
              loop
              width={windowWidth - 20}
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
          </Modal.Content>

          {/* <Box width={windowWidth} height={"17%"}>
            <Pressable onPress={() => onPressCoupang(phoneLink)}>
              <Image
                w={windowWidth}
                height={"100%"}
                resizeMode="stretch"
                source={require("../../assets/img/exit_top.png")}
              />
            </Pressable>
          </Box>
          <Box width={windowWidth} height={"17%"}>
            <Pressable onPress={() => onPressCoupang(coupangLink)}>
              <Image
                source={require("../../assets/img/exit_bottom.png")}
                height={"100%"}
                w={windowWidth}
                resizeMode="stretch"
              />
            </Pressable>
          </Box> */}
          <Box
            bg={"#ffff"}
            height={"23%"}
            width={windowWidth}
            marginTop={"30px"}
            marginBottom={"30px"}
            paddingLeft={"10px"}
          >
            <Button
              borderRadius={10}
              width={"90%"}
              height={"40%"}
              display={"flex"}
              marginLeft={"10px"}
              justifyItems={"center"}
              alignItems={"center"}
              backgroundColor={"#f1f1f1"}
              onPress={onClose}
            >
              <Text color={"#323232"} fontWeight={"bold"} fontSize={"20px"}>
                닫기
              </Text>
            </Button>
          </Box>
        </Modal>
      )}
    </>
  );
}
