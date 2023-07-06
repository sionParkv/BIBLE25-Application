import {
  Box,
  Button,
  HStack,
  Image,
  StatusBar,
  Text
} from 'native-base';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useBaseStyle, useNativeNavigation } from '../../../hooks';
import SearchBar from '../../section/search';
import { useDispatch } from 'react-redux';
import { Dispatch, SetStateAction, useEffect } from 'react';
import { menuSlice } from '../../../provider/redux/slice';
import { ImageBackground, Linking, Share, TouchableOpacity } from 'react-native';
import { marketUrl } from '../../../utils/define';
import LinearGradient from 'react-native-linear-gradient';
import { APP_STORE_URL } from '../../../utils';
import AssociateScreen from '../../page/associate';
import { gFontFamily } from '../../../constant/global';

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
      message: APP_STORE_URL
    });
  };

  const onSearch = (
    data: string,
    setInputValue: Dispatch<SetStateAction<string>>
  ) => {
    !!data && navigation.navigate('CommonScreen', { data: `search/${data}` });
    setInputValue('');
  };

  return (
    <>
      <StatusBar barStyle="light-content" />
      <Box safeAreaTop bg={color.status} />

      <HStack
        bg="white"
        px="2"
        pt="1"
        justifyContent="space-between"
        alignItems="center"
        w="100%"
      >
        <HStack alignItems="center">
          {/* <IconButton
            borderRadius="full"
            bg={color.bible}
            icon={<Icon name="menu" color="white" size={15} />}
            onPress={onToggle}
          /> */}
          <TouchableOpacity style={{ borderRadius: 20, backgroundColor: color.bible, width: 35, height: 35, display: 'flex', flexDirection: 'column', justifyContent: 'space-around', alignItems: 'center', paddingVertical: 5 }} onPress={onToggle}>
            <Box style={{ width: 20, height: 4, backgroundColor: color.white }}></Box>
            <Box style={{ width: 20, height: 4, backgroundColor: color.white }}></Box>
            <Box style={{ width: 20, height: 4, backgroundColor: color.white }}></Box>
          </TouchableOpacity>

          <Text
            fontSize="24"
            marginLeft={2}
            fontFamily={gFontFamily}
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
            //onPress={() => Linking.openURL(marketUrl['제휴'])}
            onPress={() => navigation.navigate('AssociateScreen', {})}
          >
            <Image
              size={8}
              source={require('../../../assets/img/associate_icon.png')}
              alt="1"
            />
            <Text fontSize="12" textAlign={'center'}>
              제휴
            </Text>
          </Button>
          <Button
            bg={'none'}
            variant={'unstyled'}
            height={'auto'}
            // onPress={() => Linking.openURL(marketUrl['후원마트'])}
            onPress={() => navigation.navigate('SupportScreen', {})}
          >
            <Image
              size={8}
              source={require('../../../assets/img/love_icon.png')}
              alt="2"
            />
            <Text fontSize="12" textAlign={'center'}>
              후원
            </Text>
          </Button>
          <Button
            bg={'none'}
            variant={'unstyled'}
            height={'auto'}
            onPress={onShare}
          >
            <Image
              size={8}
              source={require('../../../assets/img/like_icon.png')}
              alt="3"
            />
            <Text fontSize="12" textAlign={'center'}>
              추천
            </Text>
          </Button>
        </HStack>
      </HStack>
      <Box
        style={{ backgroundColor: '#fff', width: '100%', paddingBottom: 10 }}
        paddingX={3}
      >
        <SearchBar
          placeholder="성경종합 검색. 검색어를 입력하세요."
          onPress={onSearch}
        />
      </Box>
    </>
  );
}
