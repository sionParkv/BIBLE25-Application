import { Box, Button, HStack, StatusBar, Text, VStack } from 'native-base';

import { useBaseStyle, useNativeNavigation } from '../../../hooks';
import VerseListBtn from '../../section/verseListBtn';
import BibleMenu from '../../section/bibleMenu';
import { memo } from 'react';
import { useDispatch } from 'react-redux';
import { gFontTitle } from '../../../constant/global';
import { View } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { convertRemToAbsolute } from 'native-base/lib/typescript/theme/v33x-theme/tools';

interface Props {
  name: string;
  type: 'drawer' | 'back';
  darkmode: boolean;
  list?: string[];
  index?: number;
  bibleMenu?: menuStateType;
  onPress?: (index: number) => void;
}
export default memo(SectionBibleHeaderLayout);

function SectionBibleHeaderLayout({
  name,
  list,
  type,
  darkmode,
  index: mIndex,
  bibleMenu,
  onPress
}: Props) {
  const { color } = useBaseStyle();
  const { navigation, route } = useNativeNavigation();
  const dispatch = useDispatch();

  const onToggle = () => {
    navigation.toggleDrawer();
  };

  const onGoBack = () => {
    navigation.goBack();
  };

  const onChapNavigate = () => {
    navigation.navigate('ChapterScreen', {});
  };

  const SnbComponent = () => {
    if (list && onPress) {
      const width = 100 / list.length;

      return (
        <HStack alignItems="center" borderColor={color.bible} borderWidth={1}>
          {list.map((name, index) => (
            <Button
              w={`${width}%`}
              padding={1}
              // borderRadius={'none'}
              fontWeight={900}
              // colorScheme="secondary.200"
              _pressed={{ bg: color.white }}
              bg={`${color.white}:alpha.0`}
              // bg={
              //   /*  bibleMenu?.option.vector
              //     ? index === list.length - 1
              //       ? color.orange
              //       : color.white
              //     : index === mIndex
              //     ? color.bible
              //     :  */
              //   color.white
              // }
              //backgroundColor={'red'}
              key={index * 13}
              onPress={() => onPress(index)}
            >
              <Text
                style={{
                  color: bibleMenu?.option.vector
                    ? index === list.length - 1
                      ? color.orange
                      : color.black
                    : index === mIndex
                    ? color.bible
                    : color.black
                }}
                fontFamily={gFontTitle}
                fontSize={13}
              >
                {name}
              </Text>
            </Button>
          ))}
        </HStack>
      );
    } else {
      return <></>;
    }
  };

  const titleFontSize = name.length > 8 ? 14 : 16;
  return (
    <>
      <StatusBar barStyle="light-content" />
      <Box safeAreaTop bg={color.status} />
      <HStack
        color={color.white}
        bg={darkmode ? color.black : color.white}
        px="2"
        py="1"
        justifyContent="space-between"
        alignItems="center"
        w="100%"
        borderBottomColor={darkmode ? color.black : color.status}
        borderBottomWidth={1}
        borderBottomStyle={bibleMenu?.option.search ? 'solid' : 'none'}
      >
        <View
          style={{
            height: 40,
            flexDirection: 'row',
            justifyContent: 'space-between',
            width: '100%'
          }}
        >
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between'
            }}
          >
            <Icon
              name="arrow-back-ios"
              color="black"
              size={16}
              style={{ paddingTop: 10 }}
              onPress={onGoBack}
            />
            <Text
              margin={2}
              style={{
                color: darkmode ? color.white : color.black
              }}
              fontSize={titleFontSize}
              fontFamily={gFontTitle}
              onPress={() => {
                onChapNavigate();
              }}
            >
              {name}
            </Text>
          </View>

          <View
            style={{
              padding: 5,
              flexDirection: 'row',
              justifyContent: 'space-between'
            }}
          >
            <VerseListBtn />
            <BibleMenu />
          </View>
        </View>
      </HStack>
      <SnbComponent />
    </>
  );
}
