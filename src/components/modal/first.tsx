import { Box, Button, Image, Modal, Text, View } from 'native-base';
import { Linking, Pressable, StyleSheet, TouchableOpacity } from 'react-native';
import { isEmpty } from 'lodash';
import { api } from '../../api/define';
import { baseAxios } from '../../api';
import { useNativeNavigation } from '../../hooks';
import { useCallback, useEffect, useRef } from 'react';
import Carousel from 'react-native-reanimated-carousel';

interface Props {
  data: any;
  isOpen: boolean;
  onClose: () => void;
}

export default function FirstModal({ data, isOpen, onClose }: Props) {
  const { navigation, route } = useNativeNavigation();
  const ref = useRef<any>(null);

  console.log(data, 'data')

  const onPressImage = (id: number, link: string) => {
    baseAxios.post(api.POST_BANNER_CLICK, { id }).catch(err => console.log(err));
    onClose();
    navigation.navigate('WordScreen', {
      data: { uri: link, back: true }
    });
  };

  const renderItem = useCallback(
    ({ item }: { item: { image: string; link: string; id: number } }) => {
      const { id, link, image } = item;
      return (
        <Pressable
          key={image}
          onPress={() => onPressImage(id, link)}
        >
          <Image
            height={'100%'}
            width={300}
            resizeMode="stretch"
            source={{ uri: image }}
            alt={link}
          />
        </Pressable>
      );
    },
    []
  );

  useEffect(() => {
    console.log(ref.current?.offsetWidth, '#########################')
  }, [ref])

  return (
    <>
      {!isEmpty(data) && (
        <Modal isOpen={isOpen} onClose={onClose} zIndex={20}>
          <Modal.Content
            ref={ref}
            minHeight={500}
            width={300}
          >
            {/*<Modal.CloseButton />
            <Modal.Header borderBottomColor={'#F5F5F5'}>
              <Text fontSize={'18px'} fontWeight={500}>
                바이블 25 후원광고
              </Text>
            </Modal.Header> */}
            <View style={styles.container} >
              {/* <Carousel
                loop
                style={{}}
                width={300}
                // height={'100%'}
                autoPlay={true}
                autoPlayInterval={7000}
                data={data}
                scrollAnimationDuration={490}
                renderItem={renderItem}
              /> */}
              <TouchableOpacity onPress={() => onPressImage(data[0]?.id, data[0]?.link)}>
                <Image
                  height={'100%'}
                  // width={'100%'}
                  source={
                    { uri: data[0]?.image }
                  }
                  alt={'광고 이미지'}
                />
              </TouchableOpacity>
            </View>
            <Box bg={'#ffff'} height={'50px'}>
              <Button
                borderRadius={0}
                height={'50px'}
                backgroundColor={'#2AC1BC'}
                onPress={onClose}
              >
                닫기
              </Button>
            </Box>
          </Modal.Content>
        </Modal>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1
  }
});
