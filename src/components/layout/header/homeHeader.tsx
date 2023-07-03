import { Box, Button, HStack, IconButton, Image, StatusBar, Text } from 'native-base';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useBaseStyle, useNativeNavigation } from '../../../hooks';
import SearchBar from '../../section/search';
import { useDispatch } from 'react-redux';
import { Dispatch, SetStateAction, useEffect } from 'react';
import { menuSlice } from '../../../provider/redux/slice';
import { ImageBackground, Linking, Share } from 'react-native';
import { marketUrl } from '../../../utils/define';

export default function HomeHeaderLayout() {
  const { navigation, route } = useNativeNavigation();
  const dispatch = useDispatch();

  const { color } = useBaseStyle();

  const onToggle = () => {
    navigation.toggleDrawer();
  };

  useEffect(() => {
    route.name !== 'BibleScreen' &&
      (() => {
        dispatch(menuSlice.actions.reset());
      })();
  }, [route]);

  const onShare = () => {
    Share.share({
      message: 'https://play.google.com/store/apps/details?id=com.clsk.media&hl=ko-KR',
    });
  };

  const onSearch = (data: string, setInputValue: Dispatch<SetStateAction<string>>) => {
    !!data && navigation.navigate('CommonScreen', { data: `search/${data}` });
    setInputValue('');
  };

  return (
    <>
      <StatusBar barStyle="light-content" />
      <Box safeAreaTop bg={color.status} />

      <HStack bg="white" px="2" py="1" justifyContent="space-between" alignItems="center" w="100%">
        <HStack alignItems="center">
          <IconButton
            borderRadius="full"
            bg={color.bible}
            icon={<Icon name="menu" color="white" size={15} />}
            onPress={onToggle}
          />
          <Text
            fontSize="24"
            marginLeft={2}
            fontFamily={'S-CoreDream-6Bold'}
            style={{ color: color.bible }}
          >
            바이블 25
          </Text>
        </HStack>

        <HStack borderBottomStyle={'solid'}>
          <Button
            bg={'none'}
            variant={'unstyled'}
            height={'auto'}
            onPress={() => Linking.openURL(marketUrl['마트'])}
          >
            <Image size={6} source={require('../../../assets/img/mart_icon.png')} alt="1" />
            <Text fontSize="10" textAlign={'center'}>
              마트
            </Text>
          </Button>
          <Button
            bg={'none'}
            variant={'unstyled'}
            height={'auto'}
            onPress={() => Linking.openURL(marketUrl['후원마트'])}
          >
            <Image size={6} source={require('../../../assets/img/love_icon.png')} alt="2" />
            <Text fontSize="10" textAlign={'center'}>
              후원
            </Text>
          </Button>
          <Button bg={'none'} variant={'unstyled'} height={'auto'} onPress={onShare}>
            <Image size={6} source={require('../../../assets/img/like_icon.png')} alt="3" />
            <Text fontSize="10" textAlign={'center'}>
              추천
            </Text>
          </Button>
        </HStack>
      </HStack>
      <Box style={{ backgroundColor: '#fff' }}>
        <ImageBackground source={{ uri: 'https://t1.daumcdn.net/daumtop_deco/images/top/2022/rtn/bg_searchbar.png' }} /* resizeMode="cover" */ style={{ width: '100%', /* flexDirection: 'row', */  padding: 5, margin: 5 }}>
          <SearchBar
            placeholder="성경종합 검색. 검색어를 입력하세요."
            buttonName="검색"
            onPress={onSearch}
          />
        </ImageBackground>
      </Box>
    </>
  );
}
