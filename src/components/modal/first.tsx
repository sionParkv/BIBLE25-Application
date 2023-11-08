import { Box, Button, Image, Modal, Text, View } from 'native-base';
import { Linking, Platform, Pressable, StyleSheet, TouchableOpacity } from 'react-native';
import { isEmpty } from 'lodash';
import { api } from '../../api/define';
import { baseAxios } from '../../api';
import { useNativeNavigation } from '../../hooks';
import { useCallback, useEffect, useRef } from 'react';
import Carousel from 'react-native-reanimated-carousel';
import { Dimensions } from 'react-native';

interface Props {
  data: any;
  isOpen: boolean;
  onClose: () => void;
}

export default function FirstModal({ data, isOpen, onClose }: Props) {
  const windowWidth = Dimensions.get('window').width;
  const windowHight = Dimensions.get('window').height;

  console.log(windowWidth, '가로 :::')
  console.log(Math.floor(windowHight), '높이 :::')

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
      {!isEmpty(data) && isOpen && (
        <View padding={2} width={windowWidth} height={windowHight} style={{ position: 'absolute', zIndex: 20, display: 'flex', flexDirection: 'column', backgroundColor: '#393939' }}>
          <TouchableOpacity onPress={() => onPressImage(data[0]?.id, data[0]?.link)}>
            <Image
              resizeMode='cover'

              height={'150px'}
              source={
                { uri: data[0]?.image }
              }
              alt={'광고 이미지'}
            />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => onPressImage(data[1]?.id, data[1]?.link)} style={{ flex: 1 }}>
            <Image
              // height={Math.floor(windowHight) - 220 - 50 + 'px'}
              resizeMode='cover'
              height={'100%'}
              // width={'100%'}
              source={
                { uri: data[1]?.image }
              }
              alt={'광고 이미지'}
            />
          </TouchableOpacity>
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
          {Platform.OS !== 'android' && (<Box bg={'#393939'} height={'20px'}>
          </Box>)}
        </View>

        // <Modal isOpen={isOpen} onClose={onClose} zIndex={20}>
        //   <Modal.Content
        //     ref={ref}
        //     height={windowHight}
        //     width={windowWidth}
        //   >
        //     {/*<Modal.CloseButton />
        //     <Modal.Header borderBottomColor={'#F5F5F5'}>
        //       <Text fontSize={'18px'} fontWeight={500}>
        //         바이블 25 후원광고
        //       </Text>
        //     </Modal.Header> */}
        //     <View style={styles.container}>
        //       {/* <Carousel
        //         loop
        //         style={{}}
        //         width={300}
        //         // height={'100%'}
        //         autoPlay={true}
        //         autoPlayInterval={7000}
        //         data={data}
        //         scrollAnimationDuration={490}
        //         renderItem={renderItem}
        //       /> */}
        //       <TouchableOpacity onPress={() => onPressImage(data[0]?.id, data[0]?.link)}>
        //         <Image
        //           height={'100%'}
        //           // width={'100%'}
        //           source={
        //             { uri: data[0]?.image }
        //           }
        //           alt={'광고 이미지'}
        //         />
        //       </TouchableOpacity>
        //     </View>
        //     <Box bg={'#ffff'} height={'50px'}>
        //       <Button
        //         borderRadius={0}
        //         height={'50px'}
        //         backgroundColor={'#2AC1BC'}
        //         onPress={onClose}
        //       >
        //         닫기
        //       </Button>
        //     </Box>
        //   </Modal.Content>
        // </Modal>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1
  }
});
