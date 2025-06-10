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
import ConectionPageBar from "../pagebar/connec";
import BannerAdMain from "../../../adforus/BannerAdMain";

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
  onReadStatusChange?: (book: number, chapter: number, isRead: boolean) => void;
}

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
                                      onReadStatusChange,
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
    setAdKey((prev) => prev + 1); // 광고 리로드
    onPressNext(...args);
  };

  const handlePressForward = (...args: any[]) => {
    setAdKey((prev) => prev + 1); // 광고 리로드
    onPressforward(...args);
  };

  return (
      <View style={[styles.container, style]}>
        {Platform.OS === "android" && (
            <View style={{ marginTop: 20 }}>
              <BannerAdMain />
            </View>
        )}

        <FlatList
            contentInsetAdjustmentBehavior="always"
            ref={scrollRef}
            contentContainerStyle={[
              styles.flexGrow,
              contentContainerStyle,
              { paddingTop: 30, paddingBottom: 30 },
            ]}
            scrollEventThrottle={200}
            showsVerticalScrollIndicator={false}
            showsHorizontalScrollIndicator={false}
            {...rest}
        />

        <ConectionPageBar
            onPressforward={handlePressForward}
            onPressNext={handlePressNext}
            isPlaying={isPlaying}
            setIsPlaying={setIsPlaying}
            autoPlay={autoPlay}
            setAutoPlay={setAutoPlay}
            onReadStatusChange={onReadStatusChange}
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