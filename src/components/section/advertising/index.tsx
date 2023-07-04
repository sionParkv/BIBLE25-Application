import {
  Box,
  Image,
  View,
  Pressable,
  Center,
  VStack,
  Skeleton,
  Button,
  Text
} from 'native-base';
import { memo, useCallback, useEffect, useRef, useState } from 'react';
import { Dimensions, Linking, Touchable, TouchableOpacity } from 'react-native';
import { isEmpty } from 'lodash';
import type { ICarouselInstance } from 'react-native-reanimated-carousel';
import Carousel from 'react-native-reanimated-carousel';
import { OpenMarketUrl } from '../../../utils';
import { api } from '../../../api/define';
import { useSwrMutate } from '../../../hooks';
interface Props {
  data: AdvertistingDataType & {
    id: number;
    image: string;
    link: string;
    title: string;
  };
  type: 'slider' | 'img';
  isValidating: boolean;
}

function Advertisting({ data, type, isValidating }: Props) {
  // 해당 파트는 Api로 대체
  const windowWidth = Dimensions.get('window').width;

  const { mutate } = useSwrMutate({
    apiUrl: api.POST_BANNER_CLICK,
    res: { id: data.id ?? 0 }
  });

  const CallOpenUrl = (id: number, url: string) => {
    mutate();
    OpenMarketUrl(id, url);
  };

  const renderItem = useCallback(
    ({ item }: { item: { image: string; link: string } }) => {
      return (
        <Pressable
          key={item.image}
          onPress={() => CallOpenUrl(data.id, data.link)}
        >
          <Image
            w={windowWidth}
            h={'80px'}
            resizeMode="stretch"
            source={{ uri: item.image }}
            alt={item.link}
          />
        </Pressable>
      );
    },
    []
  );

  return (
    <Box alignItems="center">
      {!isEmpty(data) && (
        <>
          {type === 'img' &&
            (!isValidating ? (
              <TouchableOpacity onPress={() => CallOpenUrl(data.id, data.link)}>
                <Image
                  w={windowWidth}
                  h={'80px'}
                  resizeMode="stretch"
                  alt="advertising"
                  source={{ uri: data.image }}
                />
              </TouchableOpacity>
            ) : (
              <Skeleton h={'80px'} startColor="coolGray.200" />
            ))}
          {type === 'slider' && (
            <>
              <Carousel
                loop
                width={windowWidth}
                height={80}
                autoPlay={true}
                autoPlayInterval={5000}
                data={data}
                scrollAnimationDuration={490}
                renderItem={renderItem}
              />
            </>
          )}
        </>
      )}
    </Box>
  );
}
export default memo(Advertisting);
