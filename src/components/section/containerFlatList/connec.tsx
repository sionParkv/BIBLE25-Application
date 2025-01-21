import React, {useEffect, useRef, useState} from "react";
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

import ConectionPageBar from "../pagebar/connec";
import AdView from "../../../ads/adpopcornssp/AdView";

interface Props extends FlatListProps<any> {
  style?: StyleProp<ViewStyle>;
  contentContainerStyle?: StyleProp<ViewStyle>;
  onRefresh?: () => Promise<any>;
  onPressforward: any;
  onPressNext: any;
  isPlaying: any;
  setIsPlaying: any;
  autoPlay: any;
  setAutoPlay: any;
}
const AdViewWrapper = ({ adKey }: { adKey: number }) => {
  if (Platform.OS !== "android") return null;

  return (
      <View style={{ marginTop: 5 }}>
        <AdView key={adKey} />
      </View>
  );
};

const ConectionContainerFlatList = ({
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
  const latData = latlon?.[0] ?? 0;
  const lonData = latlon?.[1] ?? 0;
  const [adKey, setAdKey] = useState(0);
  const BOOK = defaultStorage.getNumber("bible_book_connec") ?? 1;
  const JANG = defaultStorage.getNumber("bible_jang_connec") ?? 1;

  useEffect(() => {
    scrollRef.current &&
      scrollRef.current.scrollToOffset({ offset: 0, animated: false });
  }, [BOOK, JANG]);
  const handlePressNext = (...args: any[]) => {
    setAdKey(prev => prev + 1); // 광고 리로드
    onPressNext(...args);
  };

  const handlePressForward = (...args: any[]) => {
    setAdKey(prev => prev + 1); // 광고 리로드
    onPressforward(...args);
  };

  return (
    <View style={[styles.container, style]}>
      {/*<Advertisting*/}
      {/*  default={{*/}
      {/*    lat: latData,*/}
      {/*    lon: lonData,*/}
      {/*    jang: JANG*/}
      {/*  }}*/}
      {/*  name={'ildok'}*/}
      {/*  isValidating={false}*/}
      {/*  type="img"*/}
      {/*  style={{*/}
      {/*    marginBottom: 20,*/}
      {/*    position: 'absolute',*/}
      {/*    top: 0,*/}
      {/*    left: 0,*/}
      {/*    right: 0,*/}
      {/*    zIndex: 1000*/}
      {/*  }}*/}
      {/*/>*/}
      {Platform.OS === "android" && (
          <View style={{ marginTop: 5 }}>
            <AdViewWrapper adKey={adKey}/>
          </View>
      )}
      <FlatList
        contentInsetAdjustmentBehavior="always"
        ref={scrollRef}
        contentContainerStyle={[
          styles.flexGrow,
          contentContainerStyle,
          { paddingTop: 30, paddingBottom: 30 }, // 광고 위치 확보를 위해 paddingTop 추가
        ]}
        scrollEventThrottle={200}
        showsVerticalScrollIndicator={false}
        showsHorizontalScrollIndicator={false}
        // ListHeaderComponent={<View style={{ height: 20 }} />} // 광고 아래 공간 확보
        {...rest}
      />
      <ConectionPageBar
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
});

export default ConectionContainerFlatList;
