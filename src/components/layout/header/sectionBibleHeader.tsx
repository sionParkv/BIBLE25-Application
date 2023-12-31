import { Box, Button, IconButton, StatusBar, Text } from 'native-base';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { useBaseStyle, useNativeNavigation } from '../../../hooks';

import Icon from 'react-native-vector-icons/MaterialIcons';
import { Image } from 'react-native';
import { gFontTitle } from '../../../constant/global';
import { memo } from 'react';

interface Props {
  name: string;
  darkmode: boolean;
}

function SectionBibleHeaderLayout({ name, darkmode, ...props }: any) {
  // const dispatch = useDispatch()

  // const BOOK = defaultStorage.getNumber('bible_book') ?? 1;
  // const JANG = defaultStorage.getNumber('bible_jang') ?? 1;

  // dispatch(bibleSelectSlice.actions.changePage({ book: BOOK, jang: JANG }))

  const { color } = useBaseStyle();

  const { navigation } = useNativeNavigation();

  const onGoBack = () => {
    navigation.navigate('HomeScreen', {});
  };

  const onNavigate = () => {
    navigation.navigate('TranslateScreen', {});
  };

  const onPressSound = () => {
    // dispatch(menuSlice.actions.change({ option: result }));
  };
  const onPressSetting = () => {
    // dispatch(menuSlice.actions.change({ option: result }));
    navigation.navigate('SettingScreen', {});
  };

  const onPressTitle = () => {
    navigation.navigate('ChapterScreen', {});
  };

  return (
    <>
      <StatusBar barStyle="light-content" />
      <Box safeAreaTop bg={color.status} />

      <View style={styles.container}>
        <View style={styles.firstView}>
          <IconButton
            icon={
              <Icon
                name="arrow-back-ios"
                color="black"
                size={24}
                // style={
                //   {
                //     // paddingLeft: 6
                //   }
                // }
              />
            }
            onPress={() => onGoBack()}
          />

          <TouchableOpacity onPress={() => onPressTitle()}>
            <Text
              // marginLeft={2}

              style={{
                color: darkmode ? color.white : color.black
              }}
              fontSize={18}
              fontFamily={gFontTitle}
            >
              {name}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.secondView}>
          <Button
            bg={color.status}
            size={0}
            w={'65px'}
            h={8}
            onPress={onNavigate}
            _pressed={{ bg: color.white }}
          >
            <Text fontSize={14} color={color.bible}>
              개역개정
            </Text>
          </Button>
          <TouchableOpacity
            onPress={() => props.setOpen((pre: boolean) => !pre)}
          >
            <View style={styles.soundIcon}>
              {props.open ? (
                // <WithLocalSvg width={24} height={24} asset={SoundOn} />
                <Image
                  source={require('../../../images/sound_on.png')}
                  style={{ width: 24, height: 24 }}
                />
              ) : (
                // <WithLocalSvg width={24} height={24} asset={SoundOff} />
                <Image
                  source={require('../../../images/sound_off.png')}
                  style={{ width: 24, height: 24 }}
                />
              )}
            </View>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => onPressSetting()}>
            <View style={styles.settingIcon}>
              {/* <WithLocalSvg width={24} height={24} asset={SettingOff} /> */}
              <Image
                source={require('../../../images/setting_off.png')}
                style={{ width: 24, height: 24 }}
              />
            </View>
          </TouchableOpacity>
        </View>
      </View>
    </>
  );
}
export default memo(SectionBibleHeaderLayout);

const styles = StyleSheet.create({
  container: {
    height: 40,
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    backgroundColor: '#ffff',
    alignItems: 'center'
  },

  firstView: {
    height: 60,
    flexDirection: 'row',
    alignItems: 'center'
  },
  secondView: {
    height: 40,
    flexDirection: 'row',
    alignItems: 'center'
  },
  soundIcon: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: 10
    // flexDirection: 'row'
  },
  settingIcon: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingRight: 15
  }
});
