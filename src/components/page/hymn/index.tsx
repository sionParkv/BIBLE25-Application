import FooterLayout from "../../layout/footer/footer";
import useWebview from "../../../hooks/webview/useWebview";
import { useBaseStyle, useNativeNavigation } from "../../../hooks";
import { Box, StatusBar } from "native-base";
import { useIsFocused } from "@react-navigation/native";
import BannerAdComponent from "../../../adforus";
import { StyleSheet, View } from "react-native";
import { useWindowDimensions } from "react-native";
import React from "react";
import NativeBannerAdMain from "../../../adforus/BannerAdMain";

export default function HymnScreen() {
  const uri = process.env.WEB_WIEW_BASE_URL!;
  // const uri = "https://dev25frontend.givemeprice.co.kr";
  const { color } = useBaseStyle();
  const { width, height } = useWindowDimensions();
  const isLandscape = width > height;

  const { navigation } = useNativeNavigation();

  const isFocused = useIsFocused();

  const onMessage = (event: any) => {
    const { name, link } = event;
    name && name === "성경" && navigation.navigate("BibleScreen", {});
    name && name === "main" && navigation.goBack();
    // name && name === '광고' && Linking.openURL(link);
    name &&
      name === "billboard" &&
      navigation.navigate("WordScreen", {
        data: { uri: link, back: true },
      });
  };

  const { WebView, currentUrl } = useWebview({
    uri: uri + "/hymn/list",
    onMessage,
  });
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
        <View style={styles.webviewContainer}>{WebView}</View>

        {!isLandscape && (
            <NativeBannerAdMain
                adUnitId="ca-app-pub-1162719494234001/2683008272"
                adSize="FULL_BANNER"
                topMargin={220}
                onAdLoaded={handleAdLoaded}
                onAdFailedToLoad={handleAdFailedToLoad}
                onAdClicked={handleAdClicked}
                style={{ backgroundColor: 'transparent'}}
            />
        )}

        {isNaN(Number(currentUrl.split("/")?.[4])) && <FooterLayout />}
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
    marginTop: 65,
    zIndex: 10,
    justifyContent: "center",
    alignItems: "center",
  },
});
