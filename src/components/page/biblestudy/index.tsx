import { Box, ScrollView, StatusBar, Text } from "native-base";

import { useBaseStyle, useNativeNavigation } from "../../../hooks";
import { useEffect, useState } from "react";
import useWebview from "../../../hooks/webview/useWebview";
import { useIsFocused } from "@react-navigation/native";
import FooterLayout from "../../layout/footer/footer";
import { StyleSheet, View } from "react-native";
import BannerAdMain from "../../../adforus/BannerAdMain";
import React from "react";
import NativeBannerAdMain from "../../../adforus/BannerAdMain";

export default function BibleStudyScreen() {
  const { color } = useBaseStyle();

  const [uri, setUri] = useState<string>("");

  const isFocused = useIsFocused();

  const { navigation } = useNativeNavigation();

  useEffect(() => {
    isFocused ? setUri(`${process.env.WEB_WIEW_BASE_URL}/lab`) : setUri("");
  }, [isFocused]);

  const onMessage = (event: any) => {
    const { name } = event;
    !!name && name === "main" && navigation.goBack();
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
        <View style={styles.webviewContainer}>{WebView}</View>

        <View style={styles.adContainer}>
          <NativeBannerAdMain
              adUnitId="ca-app-pub-1162719494234001/7170596353"
              adSize="FULL_BANNER"
              topMargin={290}
              onAdLoaded={handleAdLoaded}
              onAdFailedToLoad={handleAdFailedToLoad}
              onAdClicked={handleAdClicked}
              style={{backgroundColor: 'transparent'}}
          />
        </View>

        <FooterLayout />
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
