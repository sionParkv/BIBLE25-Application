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
import { IconButton } from 'native-base';
import { WithLocalSvg } from 'react-native-svg';
import { useBaseStyle } from '../../../hooks';
import FloatingButton from '../floating';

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

  const { color } = useBaseStyle();

  const mapState = (state: combineType) => {
    return {
      advertState: state.advert as advertType
    };
  };

  const { advertState } = useSelector(mapState);

  useEffect(() => {
    scrollRef.current &&
      scrollRef.current.scrollToOffset({ offset: 0, animated: false });
  }, []);

  const JANG = defaultStorage.getNumber('bible_jang') ?? 1;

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
            data={advertState[JANG % 10] as any}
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
