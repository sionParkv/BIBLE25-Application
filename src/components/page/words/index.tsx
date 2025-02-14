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

export default function WordScreen() {
  const { navigation, route } = useNativeNavigation();
  const [uri, setUri] = useState<string>(``);
  const { color } = useBaseStyle();
  const [back, setBack] = useState<boolean>(false);
  const [adKey, setAdKey] = useState(0);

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
    // navigation.navigate('WordScreen', {
    //   data: { uri: link, back: true }
    // });
    side && navigation.toggleDrawer();
  };

  const { WebView } = useWebview({ uri, onMessage });

  useEffect(() => {
    setAdKey((prev) => prev + 1);
  }, [uri]);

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
          <BannerAdToday key={adKey} />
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
