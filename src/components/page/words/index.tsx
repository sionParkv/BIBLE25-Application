import { useIsFocused } from "@react-navigation/native";
import { Box, StatusBar } from "native-base";
import { useEffect, useState } from "react";
import { Linking, StyleSheet, View } from "react-native";
import { useBaseStyle, useNativeNavigation } from "../../../hooks";
import useWebview from "../../../hooks/webview/useWebview";
import FooterLayout from "../../layout/footer/footer";
import SectionHeaderLayout from "../../layout/header/sectionHeader";
import BannerAdToday from "../../../adforus/BannerAdToday";
import React from "react";
import NativeBannerAdMain from "../../../adforus/BannerAdMain";

export default function WordScreen() {
  const { navigation, route } = useNativeNavigation();
  const [uri, setUri] = useState<string>(``);
  const { color } = useBaseStyle();
  const [back, setBack] = useState<boolean>(false);

  const isFocused = useIsFocused();

  useEffect(() => {
    const data = route.params as any;
    const routeUri = data?.data?.uri;
    routeUri
      ? isFocused
        ? setUri(routeUri)
        : setUri("")
      : isFocused
      ? setUri(`${process.env.WEB_WIEW_BASE_URL}/malsumlist`)
      : setUri("");
    setBack(data?.data?.back ? data?.data?.back : false);
  }, [route, isFocused]);

  const onMessage = (event: any) => {
    const { side, name, link } = event;
    name && name === "main" && navigation.navigate("DrawerScreens", {});
    name && name === "billboard" && Linking.openURL(link);

    side && navigation.toggleDrawer();
  };

  const { WebView } = useWebview({ uri, onMessage });

  const handleAdLoaded = () => {
    console.log('ContainerFlatList: 광고 로드 완료');
  };

  const handleAdFailedToLoad = (error: any) => {
    console.log('ContainerFlatList: 광고 로드 실패', error);
  };

  const handleAdClicked = () => {
    console.log('ContainerFlatList: 광고 클릭됨');
    // 광고 클릭 시 추가 로직이 필요한 경우 여기에 구현
  };

  return (
    <>
      <View style={styles.container}>
        <StatusBar barStyle="light-content" />
        <Box safeAreaTop bg={color.status} />
        {back && (
          <SectionHeaderLayout
            {...{
              name: "",
              type: "back",
              darkmode: false,
            }}
          />
        )}
        <View style={styles.webviewContainer}>{WebView}</View>
        <View style={styles.adContainer}>
          <NativeBannerAdMain
              adUnitId="ca-app-pub-1162719494234001/2841039929"
              adSize="FULL_BANNER"
              topMargin={240}
              onAdLoaded={handleAdLoaded}
              onAdFailedToLoad={handleAdFailedToLoad}
              onAdClicked={handleAdClicked}
              style={{backgroundColor: 'transparent'}}
          />
        </View>
        {!back && <FooterLayout />}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  webviewContainer: {
    flex: 1,
  },
  adContainer: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    marginTop: 55,
    zIndex: 10,
    justifyContent: "center",
    alignItems: "center",
  },
});
