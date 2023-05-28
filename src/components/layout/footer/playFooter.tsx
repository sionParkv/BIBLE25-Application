import { Box, Button, HStack, IconButton, Slider, Text, VStack } from 'native-base';
import { useBaseStyle } from '../../../hooks';
import AntDesignIcons from 'react-native-vector-icons/AntDesign';
import FontAwesomeIcons from 'react-native-vector-icons/FontAwesome';
import { TouchableOpacity } from 'react-native-gesture-handler';

export default function PlayFooterLayout() {
  const { color } = useBaseStyle();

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

          <IconButton
            bg={color.bible}
            width={'46px'}
            height={'46px'}
            marginTop={1}
            borderRadius={'full'}
            icon={<FontAwesomeIcons name="pause" size={15} color={color.white} />}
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
