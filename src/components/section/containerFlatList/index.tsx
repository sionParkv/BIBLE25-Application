import React, { useEffect, useRef } from 'react';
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
import { defaultStorage } from '../../../utils/mmkv';

import { useBaseStyle, useGetSwr } from '../../../hooks';
import { api } from '../../../api/define';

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
  const latlon = defaultStorage.getString('latlon')?.split('|');
  const latData = latlon?.[0] ?? 0;
  const lonData = latlon?.[1] ?? 0;

  // const mapState = (state: combineType) => {
  //   return {
  //     advertState: state.advert as advertType
  //   };
  // };

  // const { advertState } = useSelector(mapState);

  const BOOK = defaultStorage.getNumber('bible_book') ?? 1;

  const JANG = defaultStorage.getNumber('bible_jang') ?? 1;

  useEffect(() => {
    // mutate('bible')
    scrollRef.current &&
      scrollRef.current.scrollToOffset({ offset: 0, animated: false });
  }, [BOOK, JANG]);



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
            default={
              {
                lat: latData,
                lon: lonData,
                jang: JANG
              }
            }
            name={'bible'}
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
