import { Box, Center, Image, ScrollView } from 'native-base';
import SectionHeaderLayout from '../../layout/header/sectionHeader';
import { useState } from 'react';
import FastImage from 'react-native-fast-image';
import { Dimensions, Text } from 'react-native';
export default function ManualScreen() {
  return (
    <>
      <SectionHeaderLayout
        {...{
          name: '사용설명서',
          type: 'drawer',
          darkmode: false
        }}
      />
      <ScrollView>
        <FastImage
          style={{ width: Dimensions.get('window').width, height: 8000 }}
          source={require('../../../assets/img/manual.jpg')}
          resizeMode={FastImage.resizeMode.stretch}
        />
      </ScrollView>
    </>
  );
}
