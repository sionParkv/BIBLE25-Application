import { Text } from 'native-base';
import { StyleSheet, View } from 'react-native';
import { color } from '../../../utils';
import { useCallback, useState } from 'react';
import ReadingHeaderLayout from '../../layout/header/readingHeader';
import { FlashList } from '@shopify/flash-list';

export const copyRight = [
  { name: 'S-CoreDream-6Bold', origin: '에스코어 주식회사' },
  { name: 'SCDream6', origin: '에스코어 주식회사' },
  { name: 'NanumMyeongjo', origin: '네이버' },
  { name: 'NanumBarunGothic', origin: '네이버' },
  { name: 'NanumBarunGothicBold', origin: '네이버' },
  { name: 'NanumGothic', origin: '네이버' },
  { name: 'NanumBarunpenR', origin: '네이버' },
  { name: 'NanumPen', origin: '네이버' },
  { name: 'ChosunCentennial_otf', origin: '조선일보' },
  { name: 'IM_Hyemin-Regular', origin: 'DGB대구은행' },
  { name: 'KCC-Chassam', origin: '한국저작권위원회' },
  { name: 'KCCDodamdodam_OTF(MAC용)', origin: '한국저작권위원회' },
  { name: 'KyoboHandwriting2020pdy', origin: '교보문고' },
  { name: 'KyoboHandwriting2021sjy', origin: '교보문고' },
  { name: 'KyoboHandwriting2022khn', origin: '교보문고' },
  { name: 'LINESeedKR-Rg', origin: '라인' },
  { name: 'NanumSquareNeoOTF-Rg', origin: '네이버' },
  { name: 'NotoSansKR-Regular', origin: 'NotoSansKR-Regular' },
  { name: 'PyeongChang-Regular', origin: '강원도평창군' },
  { name: 'TAEBAEK milkyway', origin: '태백시' },
  { name: 'The Jamsil OTF 3 Regular', origin: '롯데마트' },
  { name: 'KOTRA HOPE', origin: 'KOTRA' },
  { name: '휴먼범석체', origin: '이범석' }
];

export const openLibrary = [
  { name: 'test', origin: 'github' },
  { name: 'lib', origin: 'kkk' }
];

export default function CopyRightScreen() {
  const [menuIndex, setMenuIndex] = useState<number>(0);
  const Separator = () => <View style={styles.separator} />;

  const onMenuChange = useCallback(
    (index: number) => {
      setMenuIndex(index);
    },
    [menuIndex]
  );

  const pressRight = () => {
    setMenuIndex(1);
  };

  const pressOpenLibrary = () => {
    setMenuIndex(2);
  };

  const ListItem = ({ item, index }: { item: any; index: any }) => {
    return (
      <>
        <View
          style={{
            padding: 8,
            flexDirection: 'row',
            backgroundColor: color.white
          }}
        >
          <Text
            style={{
              fontSize: 10,
              width: '50%'
            }}
          >
            {index + 1}. {item.name}
          </Text>
          <Text
            style={{
              width: '50%',
              fontSize: 10
            }}
          >
            {item.origin}
          </Text>
        </View>
        <Separator />
      </>
    );
  };
  return (
    <>
      <ReadingHeaderLayout
        {...{
          list: ['폰트', '오픈라이브러리'],
          menuIndex,
          onMenuChange
        }}
      />

      <FlashList
        // showsVerticalScrollIndicator={true}
        // showsHorizontalScrollIndicator={false}
        data={!menuIndex ? copyRight : openLibrary}
        keyExtractor={(item, index) => String(item) + index}
        renderItem={({ item, index }) => <ListItem item={item} index={index} />}
        estimatedItemSize={20}
      />
    </>
  );
}

const styles = StyleSheet.create({
  separator: {
    height: 0.4,
    backgroundColor: color.gray5,
    paddingHorizontal: 0
  }
});
