import { Box, Image, View, Pressable, Center, VStack, Skeleton, Button, Text } from 'native-base';
import { memo, useCallback, useEffect, useRef, useState } from 'react';
import { Dimensions, Linking, Touchable, TouchableOpacity } from 'react-native';
import { isEmpty } from 'lodash';
import type { ICarouselInstance } from 'react-native-reanimated-carousel';
import Carousel from 'react-native-reanimated-carousel';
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

  const renderItem = useCallback(
    ({ item }: { item: { imagePath: string; targetPage: string } }) => {
      return (
        <Pressable key={item.imagePath} onPress={() => Linking.openURL(item.targetPage)}>
          <Image
            w={windowWidth}
            h={'80px'}
            resizeMode="stretch"
            source={{ uri: item.imagePath }}
            alt={item.targetPage}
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
              <TouchableOpacity onPress={() => Linking.openURL(data.link)}>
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
                data={data?.map((data) => ({ imagePath: data.image, targetPage: data.link }))}
                scrollAnimationDuration={1000}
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
