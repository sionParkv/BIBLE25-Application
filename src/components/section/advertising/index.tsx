import { Box, Image, Pressable, Skeleton } from 'native-base';
import { memo, useCallback, useEffect } from 'react';
import { Dimensions, TouchableOpacity } from 'react-native';
import { isEmpty } from 'lodash';
import Carousel from 'react-native-reanimated-carousel';
import { OpenMarketUrl } from '../../../utils';
import { api } from '../../../api/define';
// import { useSwrMutate } from '../../../hooks';
import { baseAxios } from '../../../api';
import { useGetSwr } from '../../../hooks';
interface Props {
  default: any;
  type: 'slider' | 'img';
  isValidating: boolean;
  data?: AdvertistingDataType & {
    id: number;
    image: string;
    link: string;
    title: string;
  };
}

function Advertisting({ default: { lat, lon, jang }, type, isValidating, }: Props) {
  // 해당 파트는 Api로 대체
  const windowWidth = Dimensions.get('window').width;

  const { data, isLoading, mutate } = useGetSwr(
    api.POST_BANNER_CLICK,
    { type: 'ildok', lat: lat, lon: lon, jang: jang },
  );

  console.log(data, 'data :::')

  const CallOpenUrl = (id: number, url: string) => {
    baseAxios.post(api.POST_BANNER_CLICK, { id: data[0]?.id });
    OpenMarketUrl(id, url);
  };

  useEffect(() => {
    mutate('ildok')
  }, [jang])

  const renderItem = useCallback(
    ({ item }: { item: { image: string; link: string } }) => {
      return (
        <Pressable
          key={item.image}
          onPress={() => CallOpenUrl(data[0].id, data[0].link)}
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

  if (isLoading) {
    return <></>
  }

  return (
    <Box alignItems="center">
      {!isEmpty(data) && (
        <>
          {type === 'img' &&
            (!isValidating ? (
              <TouchableOpacity onPress={() => CallOpenUrl(data[0].id, data[0].link)}>
                <Image
                  w={windowWidth}
                  h={'92px'}
                  resizeMode="stretch"
                  alt="advertising"
                  source={{ uri: data[0].image }}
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
