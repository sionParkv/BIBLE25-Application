import React, { useEffect, useRef, useState } from "react";
import {
  FlatList,
  FlatListProps,
  Platform,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
} from "react-native";

import { defaultStorage } from "../../../utils/mmkv";
import Advertisting from "../../section/advertising";
import PageBar from "../pagebar";
import NativeBannerAdMain from "../../../adforus/BannerAdMain";


interface Props extends FlatListProps<any> {
  style?: StyleProp<ViewStyle>;
  contentContainerStyle?: StyleProp<ViewStyle>;
  onRefresh?: () => Promise<any>;
  onPressNext: any;
  onPressforward: any;
  isPlaying: any;
  setIsPlaying: any;
  autoPlay: any;
  setAutoPlay: any;
}

const ContainerFlatList = ({
                             style,
                             contentContainerStyle,
                             onRefresh,
                             onPressforward,
                             onPressNext,
                             isPlaying,
                             setIsPlaying,
                             autoPlay,
                             setAutoPlay,
                             ...rest
                           }: Props) => {
  const scrollRef = useRef<FlatList>(null);
  const latlon = defaultStorage.getString("latlon")?.split("|");
  const [adKey, setAdKey] = useState(0);

  const BOOK = defaultStorage.getNumber("bible_book") ?? 1;
  const JANG = defaultStorage.getNumber("bible_jang") ?? 1;

  const AD_UNIT_ID = "ca-app-pub-1162719494234001/2852071220"

  useEffect(() => {
    scrollRef.current &&
    scrollRef.current.scrollToOffset({ offset: 0, animated: false });
  }, [BOOK, JANG]);

  const handlePressNext = (...args: any[]) => {
    setAdKey((prev) => prev + 1); // 광고 리로드
    onPressNext(...args);
  };

  const handlePressForward = (...args: any[]) => {
    setAdKey((prev) => prev + 1); // 광고 리로드
    onPressforward(...args);
  };

  // 광고 이벤트 핸들러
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
      <View style={[styles.container, style]}>
        {Platform.OS === "android" && (
            <NativeBannerAdMain
                adUnitId={AD_UNIT_ID}
                adSize="FULL_BANNER"
                topMargin={290}
                onAdLoaded={handleAdLoaded}
                onAdFailedToLoad={handleAdFailedToLoad}
                onAdClicked={handleAdClicked}
                style={styles.bannerAd}
            />
        )}
        <FlatList
            contentInsetAdjustmentBehavior="always"
            ref={scrollRef}
            contentContainerStyle={[styles.flexGrow, contentContainerStyle]}
            scrollEventThrottle={200}
            showsVerticalScrollIndicator={false}
            showsHorizontalScrollIndicator={false}
            ListHeaderComponent={<View style={{ height: 20 }} />} // 광고 아래 공간 확보
            {...rest}
        />
        <PageBar
            onPressforward={handlePressForward}
            onPressNext={handlePressNext}
            isPlaying={isPlaying}
            setIsPlaying={setIsPlaying}
            autoPlay={autoPlay}
            setAutoPlay={setAutoPlay}
        />
      </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "white",
    position: "relative",
  },
  flexGrow: {
    flexGrow: 1,
  },
  flex: {
    flex: 1,
  },
  bannerAd: {
    // 네이티브에서 위치가 처리되므로 추가 스타일 불필요
    backgroundColor: 'transparent',
  },
});

export default ContainerFlatList;