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
import { background } from 'native-base/lib/typescript/theme/styled-system';

interface Props {
  name: string;
  darkmode: boolean;
}
export default memo(SectionBibleHeaderLayout);

function SectionBibleHeaderLayout({ name, darkmode }: Props) {
  const { color } = useBaseStyle();
  const { navigation, route } = useNativeNavigation();
  const dispatch = useDispatch();

  const onToggle = () => {
    navigation.toggleDrawer();
  };

  const onGoBack = () => {
    console.log('goback');
    navigation.goBack();
  };

  const onChapNavigate = () => {
    navigation.navigate('ChapterScreen', {});
  };

  const onNavigate = () => {
    navigation.navigate('TranslateScreen', {});
  };

  const titleFontSize = name.length > 8 ? 14 : 18;
  return (
    <>
      <View
        style={{
          height: 40,
          flexDirection: 'row',
          justifyContent: 'space-between',
          width: '100%',
          backgroundColor: color.white,
          alignItems: 'center',
        }}
      >
        <Icon
          name="arrow-back-ios"
          color="black"
          size={24}
          style={{ paddingLeft: 10 }}
          onPress={onGoBack}
        />
        <Text
          marginLeft={-4}
          style={{
            color: darkmode ? color.white : color.black,
          }}
          fontSize={titleFontSize}
          fontFamily={gFontTitle}
          onPress={() => {
            onChapNavigate();
          }}
        >
          {name}
        </Text>
        <Button bg={color.status} size={0} w={'65px'} h={8} onPress={onNavigate}>
          <Text fontSize={14}>개역개정</Text>
        </Button>
        <BibleMenu />
      </View>
    </>
  );
}
