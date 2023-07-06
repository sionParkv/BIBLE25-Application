import { useScrollToTop } from '@react-navigation/native';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import Advertisting from '../../section/advertising';

import {
  FlatList,
  FlatListProps,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle
} from 'react-native';
import { useSelector } from 'react-redux';
import PageBar from '../pagebar';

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

  const mapState = (state: combineType) => {
    return {
      advertState: state.advert as advertType,
      chapterState: state.index as indexStateType
    };
  };

  const { chapterState, advertState } = useSelector(mapState);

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
        ListHeaderComponent={
          <Advertisting
            data={advertState[Number(chapterState.JANG) % 10] as any}
            isValidating={false}
            type="img"
          />
        }
        ListFooterComponent={<PageBar />}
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
