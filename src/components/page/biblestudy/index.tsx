import { Box, ScrollView } from 'native-base';
import SectionHeaderLayout from '../../layout/header/sectionHeader';
import BibleFlatList from '../../section/flatList';
import { useBaseStyle } from '../../../hooks';

export default function BibleStudyScreen() {
  const { color } = useBaseStyle();
  const data = [
    '매튜 헨리',
    '벵겔신약',
    '내촌감삼',
    '캐논사복음',
    '랑게',
    '풀핏',
    '에페트신학주해',
    '장별요약',
    '절기예식',
    '미전풍',
    '마이어',
    '신구약 총론',
    '월밍턴 성경연구',
    '그레이스 말씀동산',
    '7단계 성경연구',
  ];
  return (
    <>
      <SectionHeaderLayout
        {...{
          name: '성경연구',
          type: 'drawer',
          darkmode: false,
          advertise: false,
        }}
      />
      <ScrollView bg={color.white}>
        <BibleFlatList datas={data} />
      </ScrollView>
    </>
  );
}
