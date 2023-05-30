import { useState } from 'react';
import SectionHeaderLayout from '../../layout/header/sectionHeader';
import ChapterSubPage from './_side/chapter';
import VerseSubPage from './_side/verse';
import { Box } from 'native-base';
import { useBaseStyle } from '../../../hooks';

export default function ChapterScreen() {
  const [menuIndex, setMenuIndex] = useState<number>(0);

  const { color } = useBaseStyle();

  const menuObject: { [key: string]: JSX.Element } = {
    ['성경']: <ChapterSubPage />,
    ['장']: <VerseSubPage />,
  };

  const onPress = (index: number) => {
    setMenuIndex(index);
  };

  return (
    <>
      <SectionHeaderLayout
        {...{
          name: '목차 선택',
          type: 'back',
          darkmode: false,
          advertise: false,
          list: Object.keys(menuObject),
          index: menuIndex,
          onPress: onPress,
        }}
      />
      <Box
        h={'100%'}
        bg={color.white}
        borderTopWidth="1"
        borderColor={color.status}
        safeAreaBottom={true}
      >
        {Object.values(menuObject)[menuIndex]}
      </Box>
    </>
  );
}
