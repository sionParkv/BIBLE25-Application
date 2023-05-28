import { Image } from 'native-base';
import { useBaseStyle, useNativeNavigation } from '../../../hooks';
import SectionHeaderLayout from '../../layout/header/sectionHeader';

export default function PhotoDetailScreen() {
  const { route } = useNativeNavigation();

  const { color } = useBaseStyle();

  const { name, img } = route.params as any;

  return (
    <>
      <SectionHeaderLayout {...{ name, type: 'back', darkmode: true, advertise: false }} />
      <Image bg={color.black} src={img} alt="photo" resizeMode="contain" w={'100%'} h={'100%'} />
    </>
  );
}
