import { Box, Button, IconButton, Slider, Text, VStack } from 'native-base';
import { useBaseStyle, useSwrFetcher } from '../../../hooks';
import FontAwesomeIcons from 'react-native-vector-icons/FontAwesome';
import { TouchableOpacity } from 'react-native-gesture-handler';
import Sound from 'react-native-sound';
import { api } from '../../../api/define';
import { memo, useState } from 'react';

interface Props {
  music: Sound;
}

function PlayFooterLayout({ music }: Props) {
  const { color } = useBaseStyle();

  const [playState, setPlayState] = useState<'play-circle' | 'pause-circle'>('play-circle');

  const onPlay = () => {
    playState === 'play-circle'
      ? (() => {
          setPlayState('pause-circle');
          music.play();
        })()
      : (() => {
          music.pause();
          setPlayState('play-circle');
        })();
  };

  return (
    <Box bg="white" width="100%" height={85} alignSelf="center">
      <VStack>
        <Slider
          w="100%"
          defaultValue={2}
          minValue={0}
          maxValue={100}
          accessibilityLabel="sound"
          step={1}
        >
          <Slider.Track>
            <Slider.FilledTrack bg={color.bible} />
          </Slider.Track>
        </Slider>
        <Box flexDirection={'row'} justifyContent={'space-around'} w={'100%'}>
          <Button
            variant={'bibleoutlined'}
            padding={1.4}
            marginTop={2}
            width={'50'}
            textAlign={'center'}
            height={7}
          >
            <Text color={color.bible} fontSize={12} fontWeight={700}>
              1 배속
            </Text>
          </Button>
          <TouchableOpacity style={{ marginTop: 10 }}>
            <FontAwesomeIcons name="step-backward" size={30} color={color.bible} />
          </TouchableOpacity>

          <FontAwesomeIcons
            onPress={onPlay}
            name={playState}
            style={{ marginTop: 5 }}
            size={40}
            color={color.bible}
          />

          <TouchableOpacity style={{ marginTop: 10 }}>
            <FontAwesomeIcons name="step-forward" size={30} color={color.bible} />
          </TouchableOpacity>
          <Button
            variant={'bibleoutlined'}
            marginTop={2}
            padding={1.4}
            width={'50'}
            textAlign={'center'}
            height={7}
          >
            <Text color={color.bible} fontSize={13} fontWeight={700}>
              찬송가
            </Text>
          </Button>
        </Box>
      </VStack>
    </Box>
  );
}
export default memo(PlayFooterLayout);
