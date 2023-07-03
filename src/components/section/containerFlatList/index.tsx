import { useScrollToTop } from '@react-navigation/native';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  FlatList,
  FlatListProps,
  RefreshControl,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle
} from 'react-native';
import { useSelector } from 'react-redux';

interface Props extends FlatListProps<any> {
  style?: StyleProp<ViewStyle>;
  contentContainerStyle?: StyleProp<ViewStyle>;
  onRefresh?: () => Promise<any>;
}

const ContainerFlatList = ({
  style,
  contentContainerStyle,
  onRefresh,
  ...rest
}: Props) => {
  const scrollRef = useRef<FlatList>(null);
  // useScrollToTop(scrollRef as any);

  const chapterState = useSelector(
    (state: combineType) => state.index
  ) as indexStateType;

  useEffect(() => {
    chapterState &&
      scrollRef.current &&
      scrollRef.current.scrollToOffset({ offset: 0, animated: false });
  }, [chapterState]);

  return (
    <View style={[styles.container, style]}>
      <FlatList
        contentInsetAdjustmentBehavior="always"
        ref={scrollRef}
        contentContainerStyle={[styles.flexGrow, contentContainerStyle]}
        scrollEventThrottle={200}
        showsVerticalScrollIndicator={false}
        showsHorizontalScrollIndicator={false}
        {...rest}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'white'
  },
  flexGrow: {
    flexGrow: 1
  },
  flex: {
    flex: 1
  }
});

export default ContainerFlatList;
