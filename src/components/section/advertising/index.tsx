import { Box, Image, View, Pressable, Center, VStack, Skeleton } from 'native-base';
import { memo, useCallback, useEffect, useState } from 'react';
import { Dimensions, Linking, Touchable, TouchableOpacity } from 'react-native';
import Carousel from 'react-native-snap-carousel';
import { isEmpty } from 'lodash';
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

export default function Advertisting({ data, type, isValidating }: Props) {
  // 해당 파트는 Api로 대체
  const windowWidth = Dimensions.get('window').width;
  const [index, setIndex] = useState(0);
  const TypeCarousel = Carousel as any;

  const renderItem = useCallback(
    ({ item }: { item: { imagePath: string; targetPage: string } }) => {
      return (
        <Pressable onPress={() => Linking.openURL(item.targetPage)}>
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
            <TypeCarousel
              slideStyle={{ width: windowWidth, height: 80 }}
              data={data.map((data) => ({ imagePath: data.image, targetPage: data.link }))}
              renderItem={renderItem}
              sliderWidth={windowWidth}
              itemWidth={windowWidth}
              inactiveSlideOpacity={1}
              inactiveSlideScale={1}
              vertical={false}
              loop
              autoplay
              onSnapToItem={setIndex}
            />
          )}
        </>
      )}
    </Box>
  );
}
/* export default memo(Advertisting);
 */
