import { Box, Center, Image, ScrollView } from 'native-base';
import SectionHeaderLayout from '../../layout/header/sectionHeader';
import { useState } from 'react';
import FastImage from 'react-native-fast-image';
import { Dimensions } from 'react-native';
export default function ManualScreen() {
  return (
    <>
      <SectionHeaderLayout
        {...{
          name: '사용설명서',
          type: 'drawer',
          darkmode: false,
          advertise: false,
        }}
      />
      <ScrollView>
        <FastImage
          style={{ width: '100%', height: 8000 }}
          source={require('../../../assets/img/manual.jpg')}
          resizeMode={FastImage.resizeMode.cover}
        />
      </ScrollView>
    </>
  );
}
