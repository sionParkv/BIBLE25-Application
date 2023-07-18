import { Box, Button, HStack, StatusBar, Text, VStack } from 'native-base';

import { useBaseStyle, useNativeNavigation } from '../../../hooks';
import BibleMenu from '../../section/bibleMenu';
import { memo, useState } from 'react';
import { useDispatch } from 'react-redux';
import { gFontTitle } from '../../../constant/global';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import SoundOn from '../../../assets/svg/SoundOn.svg';
import SoundOff from '../../../assets/svg/SoundOff.svg';
import SettingOff from '../../../assets/svg/SettingOff.svg';

import { color } from '../../../utils';
import { WithLocalSvg } from 'react-native-svg';

interface Props {
  name: string;
  darkmode: boolean;
}

function SectionBibleHeaderLayout({ name, darkmode, ...props }: any) {
  const { color } = useBaseStyle();

  const { navigation } = useNativeNavigation();

  const onGoBack = () => {
    navigation.goBack();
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
      <View style={styles.container}>
        <View style={styles.firstView}>
          <TouchableOpacity onPress={() => onGoBack()}>
            <Icon
              name="arrow-back-ios"
              color="black"
              size={24}
              style={{ paddingLeft: 15 }}
            />
          </TouchableOpacity>

          <TouchableOpacity onPress={() => onPressTitle()}>
            <Text
              marginLeft={2}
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
            {/* <TouchableOpacity onPress={() => onNavigate()}> */}
            <Text fontSize={14} color={color.bible}>
              개역개정
            </Text>
            {/* </TouchableOpacity> */}
          </Button>
          <TouchableOpacity
            onPress={() => props.setOpen((pre: boolean) => !pre)}
          >
            <View style={styles.soundIcon}>
              {props.open ? (
                <WithLocalSvg width={24} height={24} asset={SoundOn} />
              ) : (
                <WithLocalSvg width={24} height={24} asset={SoundOff} />
              )}
            </View>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => onPressSetting()}>
            <View style={styles.settingIcon}>
              <WithLocalSvg width={24} height={24} asset={SettingOff} />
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
    backgroundColor: color.white,
    alignItems: 'center'
  },

  firstView: {
    height: 40,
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
    paddingRight: 10
  }
});
