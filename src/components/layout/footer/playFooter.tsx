import { Box, Button, Slider, Text, VStack } from 'native-base';
import {
  useBaseStyle,
  useNativeNavigation,
  useSwrFetcher
} from '../../../hooks';
import FontAwesomeIcons from 'react-native-vector-icons/FontAwesome';
import { memo, useEffect, useMemo, useState } from 'react';
import Sound from 'react-native-sound';
import { api } from '../../../api/define';
import { useDispatch } from 'react-redux';
import { indexSlice } from '../../../provider/redux/slice';
import { BibleStep } from '../../../utils/define';
import { useIsFocused } from '@react-navigation/native';
import { Alert, BackHandler, TouchableOpacity } from 'react-native';

interface Props {
  chapterState: indexStateType;
  schecked: boolean;
}

function PlayFooterLayout({ chapterState, schecked }: Props) {
  const { color } = useBaseStyle();

  const [sound, setSound] = useState<Sound | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [totalDuration, setTotalDuration] = useState(0);
  const [speed, setSpeed] = useState(1);

  const [isloading, setIsLoading] = useState<boolean>(false);

  const { navigation, route } = useNativeNavigation();

  const { BOOK, JANG } = chapterState;

  const { data, mutate } = useSwrFetcher({
    apiUrl: api.GET_BIBLE_AUDIO.replace('{book}', BOOK).replace('{jang}', JANG)
  });

  const [go, setGo] = useState(false);

  const dispatch = useDispatch();

  const isFocused = useIsFocused();

  useEffect(() => {
    Sound.setCategory('Playback');
    const audio = new Sound(data?.name ?? '', Sound.MAIN_BUNDLE, (error) => {
      if (error) {
        console.log('Error loading sound: ', error);
      } else {
        setSound(audio);
        setIsLoading(true);
        setTotalDuration(audio.getDuration());
      }
    });

    return () => {
      console.log('언마운트 시점');
      audio?.setSpeed(1);
      setSpeed(1);
      audio?.stop();
      setCurrentTime(0);
      setTotalDuration(0);
      setIsPlaying(false);

      if (sound) {
        sound.release();
        setSound(null);
      }
    };
  }, [data, isFocused]);

  useEffect(() => {
    const interval = setInterval(() => {
      if (sound && isPlaying && schecked) {
        sound.getCurrentTime((seconds: any) => {
          setCurrentTime(seconds);
        });
      }
    }, 1000);

    const pause = () => {
      sound?.pause();
      setIsPlaying(false);
    };

    schecked === false && pause();

    return () => {
      clearInterval(interval);
    };
  }, [sound, isPlaying, schecked]);

  const onPlayPausePressed = () => {
    if (isPlaying) {
      sound?.pause();
    } else {
      sound?.play((success: any) => {
        if (success) {
          setIsPlaying(true);
          setCurrentTime(totalDuration);
        }
      });
    }
    setIsPlaying(!isPlaying);
  };

  const onSliderValueChanged = (value: any) => {
    setCurrentTime(value);
    sound?.setCurrentTime(value);
  };

  const onReset = () => {
    sound?.setSpeed(1);
    setSpeed(1);
    sound?.stop();
    setCurrentTime(0);
    setTotalDuration(0);
    setIsPlaying(false);
  };

  const onPressforward = async (number: number) => {
    if (Number(BOOK) === 1 && number === 0) {
      onReset();
      mutate(
        api.GET_BIBLE_AUDIO.replace('{book}', BOOK).replace('{jang}', JANG)
      );
    } else if (number === 0) {
      dispatch(
        indexSlice.actions.change({
          BOOK: Number(BOOK) - 1,
          JANG: BibleStep[Number(BOOK) - 2].count
        })
      );
    } else {
      dispatch(indexSlice.actions.change({ BOOK: BOOK, JANG: number }));
    }
  };
  const onPressNext = (number: number) => {
    if (number < BibleStep[Number(BOOK) - 1].count) {
      dispatch(indexSlice.actions.change({ BOOK: BOOK, JANG: number }));
    } else if (number >= BibleStep[Number(BOOK) - 1].count) {
      dispatch(indexSlice.actions.change({ BOOK: BOOK + 1, JANG: 1 }));
    } else {
      mutate(
        api.GET_BIBLE_AUDIO.replace('{book}', BOOK).replace('{jang}', JANG)
      );
      onReset();
    }
  };

  const onAudioUp = () => {
    isPlaying &&
      setSpeed((pre) => {
        const up = pre === 1 ? pre + 1 : pre + 2;
        console.log(up);
        up < 5 ? sound?.setSpeed(up) : sound?.setSpeed(1);
        return up < 5 ? up : 1;
      });
  };

  useMemo(() => {
    const checked = BOOK && JANG;
    checked && onReset();
  }, [BOOK, JANG]);

  const count = () => {
    switch (speed) {
      case 1:
        return 2;

      case 2:
        return 4;
      default:
        return 1;
    }
  };

  useEffect(() => {
    if (currentTime === totalDuration) {
      console.log('go next page :::');

      isPlaying && onPressNext(Number(JANG) + 1);
    }
  }, [currentTime]);

  return (
    <>
      {schecked && (
        <Box bg="white" width="100%" height={85} alignSelf="center">
          {isloading && (
            <VStack>
              <Slider
                w="100%"
                value={currentTime}
                minValue={0}
                maxValue={totalDuration}
                accessibilityLabel="sound"
                onChange={onSliderValueChanged}
                step={1}
              >
                <Slider.Track>
                  <Slider.FilledTrack bg={color.bible} />
                </Slider.Track>
              </Slider>
              <Box
                flexDirection={'row'}
                justifyContent={'space-around'}
                w={'100%'}
              >
                <Button
                  variant={'bibleoutlined'}
                  padding={1.4}
                  marginTop={2}
                  width={'50'}
                  textAlign={'center'}
                  height={7}
                  onPress={onAudioUp}
                >
                  <Text color={color.bible} fontSize={12} fontWeight={700}>
                    {count()} 배속
                  </Text>
                </Button>
                <TouchableOpacity
                  style={{ marginTop: 10 }}
                  onPress={() => onPressforward(Number(JANG) - 1)}
                >
                  <FontAwesomeIcons
                    name="step-backward"
                    size={30}
                    color={color.bible}
                  />
                </TouchableOpacity>

                <TouchableOpacity onPress={onPlayPausePressed}>
                  <FontAwesomeIcons
                    name={isPlaying ? 'pause-circle' : 'play-circle'}
                    style={{ marginTop: 5 }}
                    size={40}
                    color={color.bible}
                  />
                </TouchableOpacity>
                <TouchableOpacity
                  style={{ marginTop: 10 }}
                  onPress={() => onPressNext(Number(JANG) + 1)}
                >
                  <FontAwesomeIcons
                    name="step-forward"
                    size={30}
                    color={color.bible}
                  />
                </TouchableOpacity>
                <Button
                  variant={'bibleoutlined'}
                  marginTop={2}
                  padding={1.4}
                  width={'50'}
                  textAlign={'center'}
                  height={8}
                  onPress={() => navigation.navigate('HymnScreen', {})}
                >
                  <Text color={color.bible} fontSize={13} fontWeight={700}>
                    찬송가
                  </Text>
                </Button>
              </Box>
            </VStack>
          )}
        </Box>
      )}
    </>
  );
}
export default memo(PlayFooterLayout);
