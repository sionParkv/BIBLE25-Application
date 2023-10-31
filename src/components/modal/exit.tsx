import {
  Box,
  Button,
  Image,
  Modal,
  Text,
  View,
  useDisclose
} from 'native-base';
// import { useBaseStyle, useSwrMutate } from '../../hooks';
import { Linking, Pressable, StyleSheet, TouchableOpacity } from 'react-native';
import { isEmpty } from 'lodash';
import { color } from '../../utils';
import { Link } from '@react-navigation/native';
import { api } from '../../api/define';
import { baseAxios } from '../../api';
import { useCallback } from 'react';
import Carousel from 'react-native-reanimated-carousel';
import { err } from 'react-native-svg/lib/typescript/xml';

interface Props {
  data: any;
  isOpen: boolean;
  onCancel: () => void;
  onClose: () => void;
}

export default function ExitModal({
  data,
  isOpen,
  onCancel,
  onClose
}: Props) {

  console.log(data, 'data :::')

  const onPressImage = (id: number, link: string) => {
    baseAxios.post(api.POST_BANNER_CLICK, { id: id }).catch(err => console.log(err));
    Linking.openURL(link);
    return onClose();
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
            resizeMode="stretch"
            source={{ uri: image }}
            alt={link}
          />
        </Pressable>
      );
    },
    []
  );

  return (
    <>
      <Modal isOpen={isOpen} onClose={onCancel} zIndex={20}>
        <Modal.Content minHeight={500} width={300}>
          {/* <Modal.CloseButton />
          <Modal.Header borderBottomColor={'#F5F5F5'}>
            <Text fontSize={'18px'} fontWeight={500}>
              바이블 25
            </Text>
          </Modal.Header> */}

          <View style={styles.container}>
            <Carousel
              loop
              width={300}
              // height={'100%'}
              autoPlay={true}
              autoPlayInterval={7000}
              data={data}
              scrollAnimationDuration={490}
              renderItem={renderItem}
            />
            {/* {!isEmpty(data) && (
              <TouchableOpacity onPress={() => onPressImage()}>
                <Image
                  source={{
                    uri: data
                  }}
                  w={'100%'}
                  h={'100%'}
                  alt={'alt'}
                />
              </TouchableOpacity>
            )} */}
          </View>

          <Box bg={'#ffff'} height={'50px'}>
            <Button
              borderRadius={0}
              height={'50px'}
              backgroundColor={'#2AC1BC'}
              onPress={onClose}
            >
              종료
            </Button>
          </Box>
        </Modal.Content>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1
  }
  // webview: {
  //   flex: 1
  // }
});
