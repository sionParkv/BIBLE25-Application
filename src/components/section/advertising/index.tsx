import { isEmpty } from 'lodash';
import { Box, Image, Pressable, Skeleton } from 'native-base';
import { memo, useCallback, useEffect } from 'react';
import {
  Dimensions,
  Linking,
  StyleProp,
  TouchableOpacity,
  ViewStyle
} from 'react-native';
import Carousel from 'react-native-reanimated-carousel';
import { api } from '../../../api/define';
// import { useSwrMutate } from '../../../hooks';
import { baseAxios } from '../../../api';
import { useGetSwr, useNativeNavigation } from '../../../hooks';
interface Props {
  default: any;
  type: 'slider' | 'img';
  name: string;
  isValidating: boolean;
  data?: AdvertistingDataType & {
    id: number;
    image: string;
    link: string;
    title: string;
  };
  style?: StyleProp<ViewStyle>;
}

function Advertisting({
  default: { lat, lon, jang },
  type,
  name,
  isValidating,
  style
}: Props) {
  // 해당 파트는 Api로 대체
  const windowWidth = Dimensions.get('window').width;
  const { data, isLoading, mutate } = useGetSwr(api.POST_BANNER_CLICK, {
    type: name,
    lat: lat,
    lon: lon,
    jang: jang
  });
  const { navigation, route } = useNativeNavigation();

  const CallOpenUrl = (id: number, url: string) => {
    baseAxios({
      method: 'PATCH',
      url: api.POST_BANNER_CLICK,
      params: { id }
    }).catch((err) => console.log(err));
    // OpenMarketUrl(id, url);
    // navigation.navigate('WordScreen', {
    //   data: { uri: url, back: true }
    // });
    Linking.openURL(url);
  };

  useEffect(() => {
    mutate(name);
  }, [jang]);

  const renderItem = useCallback(
    ({ item }: { item: { image: string; link: string; id: number } }) => {
      const { id, link, image } = item;
      console.log(item.image);
      return (
        <Pressable key={image} onPress={() => CallOpenUrl(id, link)}>
          <Image
            w={windowWidth}
            h={'80px'}
            resizeMode="stretch"
            source={{ uri: image }}
            alt={link}
          />
        </Pressable>
      );
    },
    []
  );

  if (isLoading) {
    return <></>;
  }

  return (
    <Box alignItems="center" style={style}>
      {!isEmpty(data) && (
        <>
          {type === 'img' &&
            (!isValidating ? (
              <TouchableOpacity
                onPress={() => CallOpenUrl(data[0]?.id, data[0]?.link)}
              >
                <Image
                  w={windowWidth}
                  h={'92px'}
                  resizeMode="stretch"
                  alt="advertising"
                  source={{ uri: data[0]?.image }}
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
