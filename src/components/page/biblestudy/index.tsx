import SectionHeaderLayout from '../../layout/header/sectionHeader';
import BibleFlatList from '../../section/flatList';

export default function BibleStudyScreen() {
  const data = ['acds', 'f'];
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

      <BibleFlatList datas={data} />
    </>
  );
}
