import { IconButton } from 'native-base';
import { Dimensions } from 'react-native';
import { WithLocalSvg } from 'react-native-svg';
import { useBaseStyle } from '../../../hooks';

export default function FloatingButton() {
  const { color, opacity } = useBaseStyle();

  return (
    <>
      <IconButton
        m={'8px'}
        borderRadius="full"
        bg={color.bible}
        variant="solid"
        p="3"
        ref={(ref) => console.log(ref)}
        opacity={opacity[80]}
        position={'absolute'}
        left={Dimensions.get('window').width - 90}
        top={Dimensions.get('window').height - 180}
        icon={
          <WithLocalSvg
            width={30}
            height={30}
            asset={require('../../../assets/svg/note_icon.svg')}
          />
        }
      />
    </>
  );
}
