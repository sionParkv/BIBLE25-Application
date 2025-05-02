import { Box, Button, Slider, Text, VStack } from 'native-base';
import { memo, useEffect, useMemo, useRef, useState } from 'react';
import FontAwesomeIcons from 'react-native-vector-icons/FontAwesome';
import { useBaseStyle, useNativeNavigation } from '../../../hooks';

import { useIsFocused } from '@react-navigation/native';
import { AppState, TouchableOpacity } from 'react-native';
import TrackPlayer, {
  usePlaybackState,
  useProgress,
  State,
  Event, RepeatMode
} from 'react-native-track-player';
import { useDispatch } from 'react-redux';
import { bibleSelectSlice } from '../../../provider/redux/slice';
import { BibleStep } from '../../../utils/define';
import { defaultStorage } from '../../../utils/mmkv';

export const bibleAudioList = [
  'Gen',
  'Exo',
  'Lev',
  'Num',
  'Deu',
  'Jos',
  'Jdg',
  'Rut',
  '1Sa',
  '2Sa',
  '1Ki',
  '2Ki',
  '1Ch',
  '2Ch',
  'Ezr',
  'Neh',
  'Est',
  'Job',
  'Psa',
  'Pro',
  'Ecc',
  'Son',
  'Isa',
  'Jer',
  'Lam',
  'Eze',
  'Dan',
  'Hos',
  'Joe',
  'Amo',
  'Oba',
  'Jon',
  'Mic',
  'Nah',
  'Hab',
  'Zep',
  'Hag',
  'Zec',
  'Mal',
  'Mat',
  'Mar',
  'Luk',
  'Joh',
  'Act',
  'Rom',
  '1Co',
  '2Co',
  'Gal',
  'Eph',
  'Phi',
  'Col',
  '1Th',
  '2Th',
  '1Ti',
  '2Ti',
  'Tit',
  'Phm',
  'Heb',
  'Jam',
  '1Pe',
  '2Pe',
  '1Jo',
  '2Jo',
  '3Jo',
  'Jud',
  'Rev'
];

interface Props {
  onTrigger: () => void;
  openSound: boolean;
}

function PlayFooterLayout({ onTrigger, openSound }: Props) {
  const { color } = useBaseStyle();
  const dispatch = useDispatch();
  const BOOK = defaultStorage.getNumber('bible_book') ?? 1;
  const JANG = defaultStorage.getNumber('bible_jang') ?? 1;

  const [soundSpeed, setSoundSpeed] = useState(1);
  const [autoPlay, setAutoPlay] = useState<boolean>(false);
  const [isTrackEndProcessed, setIsTrackEndProcessed] = useState<boolean>(false);

  const { navigation } = useNativeNavigation();
  const isFocused = useIsFocused();
  const appState = useRef(AppState.currentState);

  // TrackPlayer 3.x에서 변경된 훅
  const playbackState = usePlaybackState();
  const progress = useProgress();

  // 재생 상태 계산
  const isPlaying = playbackState.state === State.Playing;

  const soundUrl = (book: number, jang: number) => {
    return `${process.env.AUDIO_BASE_URL}${bibleAudioList[book - 1]}${String(
        jang
    ).padStart(3, '0')}.mp3`;
  };

  useEffect(() => {
    // 이벤트 리스너 설정
    const trackEndListener = TrackPlayer.addEventListener(Event.PlaybackQueueEnded,async () => {
      if (isTrackEndProcessed) {
        console.log('Event already processed, skipping');
        return;
      }
      setIsTrackEndProcessed(true);
      await TrackPlayer.stop();
      setTimeout(() => {
        console.log('Moving to next chapter');
        onPressNext(JANG);
      }, 100);
    });

    // 컴포넌트 언마운트 시 이벤트 리스너 제거
    return () => {
      trackEndListener.remove();
    };
  }, [JANG,BOOK,isTrackEndProcessed]);

  // 초기 설정 및 앱 상태 변경 처리
  useEffect(() => {
    const setupPlayer = async () => {
      try {
        await TrackPlayer.reset();
        setIsTrackEndProcessed(false);
        await TrackPlayer.updateOptions({
          capabilities: [],
          forwardJumpInterval: 30,
          backwardJumpInterval: 30,
          progressUpdateEventInterval: 1,
          // 반복 재생 비활성화
          repeatMode: RepeatMode ? RepeatMode.Off : 0,
          android: {
            appKilled: false
          },
        });
        await TrackPlayer.add({
          id: 'bible',
          url: soundUrl(BOOK, JANG),
          title: `${bibleAudioList[BOOK - 1]} ${JANG}`,
          artist: 'Bible Audio'
        });
      } catch (error) {
        console.log('Error setting up player:', error);
      }
    };

    setupPlayer();

    const handleAppStateChange = (nextAppState: any) => {
      if (
          appState.current.match(/inactive|active/) &&
          nextAppState === 'background'
      ) {
        TrackPlayer.pause();
      }
      appState.current = nextAppState;
    };

    const subscription = AppState.addEventListener('change', handleAppStateChange);

    if (!isFocused) {
      TrackPlayer.reset();
      TrackPlayer.pause();
      console.log('stop bible audio');
    }

    return () => {
      subscription.remove();
    };
  }, [BOOK, JANG, isFocused]);

  // 재생 상태 및 버퍼링 모니터링
  useEffect(() => {
    if (playbackState.state === State.Ready && autoPlay) {
      onTrigger();
      TrackPlayer.play();
      setAutoPlay(false);
    }
  }, [playbackState.state, autoPlay]);

  useEffect(() => {
    // 이전에 재생 중이었다가 완료된 경우 감지
    if (
        playbackState.state === State.Ready ||
        playbackState.state === State.Stopped ||
        playbackState.state === State.None
    ) {
      // 트랙이 끝까지 재생된 경우 (progress가 거의 끝에 도달)
      if (
          progress.position > 0 &&
          progress.duration > 0 &&
          progress.position >= progress.duration - 1 &&
          !isTrackEndProcessed
      ) {
        console.log('Detected track end through progress monitoring');
        setIsTrackEndProcessed(true);

        // 짧은 지연 후 다음 장으로 이동
        setTimeout(() => {
          console.log('Moving to next chapter from progress monitor');
          onPressNext(JANG);
        }, 100);
      }
    } else if (playbackState.state === State.Playing) {
      // 재생이 시작되면 플래그 초기화
      setIsTrackEndProcessed(false);
    }
  }, [playbackState.state, progress.position, progress.duration]);

  // 장/책 변경 시 새 오디오 로드
  useEffect(() => {
    if (autoPlay) {
      const loadNewTrack = async () => {
        try {
          await TrackPlayer.reset();
          await TrackPlayer.add({
            id: 'bible',
            url: soundUrl(BOOK, JANG),
            title: `${bibleAudioList[BOOK - 1]} ${JANG}`,
            artist: 'Bible Audio'
          });
          await TrackPlayer.play();
        } catch (error) {
          console.log('Error loading new track:', error);
        }
      };

      loadNewTrack();
      setAutoPlay(false);
    }
  }, [BOOK, JANG, autoPlay]);

  const playSound = async () => {
    try {
      await TrackPlayer.play();
    } catch (error) {
      console.log('Error playing sound:', error);
    }
  };

  const changeBasuk = async (baesok: number) => {
    let newSpeed = 1;
    if (baesok === 1) {
      newSpeed = 1.2;
    } else if (baesok === 1.2) {
      newSpeed = 1.5;
    } else if (baesok === 1.5) {
      newSpeed = 1;
    }

    try {
      // TrackPlayer 3.x에서는 setRate 대신 updateOptions 사용
      await TrackPlayer.updateOptions({
        capabilities: [],
        forwardJumpInterval: 30,
        backwardJumpInterval: 30,
        progressUpdateEventInterval: 1,
        android: {
          appKilled: false
        },
      });
      await TrackPlayer.setRate(newSpeed);
      setSoundSpeed(newSpeed);
    } catch (error) {
      console.log('Error changing speed:', error);
    }
  };

  const getBaeSokName = (): string => {
    let name = '1';
    if (soundSpeed === 1) {
      name = '1';
    } else if (soundSpeed === 1.2) {
      name = '2';
    } else if (soundSpeed === 1.5) {
      name = '4';
    }
    return name;
  };

  const onPressforward = async (jang: number) => {
    const curJang = jang - 1;

    if (curJang === 0) {
      if (BOOK > 1) {
        defaultStorage.set('bible_book_connec', BOOK - 1);
        defaultStorage.set('bible_jang', BibleStep[BOOK - 2].count);
        dispatch(
            bibleSelectSlice.actions.changePage({
              book: BOOK - 1,
              jang: BibleStep[BOOK - 2].count
            })
        );
      }
    } else {
      defaultStorage.set('bible_jang', curJang);
      dispatch(
          bibleSelectSlice.actions.changePage({ book: BOOK, jang: curJang })
      );
    }
    onTrigger();
    setAutoPlay(true);
  };

  const onPressNext = (jang: number) => {
    const curJang = jang + 1;
    const totalJang = BibleStep[BOOK - 1].count;
    if (curJang > totalJang) {
      if (BOOK === 66) {
        return;
      } else {
        defaultStorage.set('bible_book', BOOK + 1);
        defaultStorage.set('bible_jang', 1);
        dispatch(
            bibleSelectSlice.actions.changePage({ book: BOOK + 1, jang: 1 })
        );
      }
    } else {
      defaultStorage.set('bible_jang', curJang);
      dispatch(
          bibleSelectSlice.actions.changePage({ book: BOOK, jang: jang + 1 })
      );
    }
    onTrigger();
    setAutoPlay(true);
  };

  const onSliderValueChanged = async (value: any) => {
    await TrackPlayer.seekTo(value);
  };

  const onPlaySwitch = async () => {
    try {
      if (isPlaying) {
        await TrackPlayer.pause();
      } else {
        await playSound();
      }
    } catch (error) {
      console.log('Error switching play state:', error);
    }
  };

  return (
      <>
        <Box
            bg="white"
            width="100%"
            height={85}
            alignSelf="center"
            display={openSound ? 'flex' : 'none'}
        >
          <VStack>
            <Slider
                w="100%"
                value={progress?.position}
                minValue={0}
                maxValue={progress?.duration > 0 ? progress.duration : 100}
                accessibilityLabel="sound"
                onChange={onSliderValueChanged}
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
                  onPress={() => changeBasuk(soundSpeed)}
              >
                <Text color={color.bible} fontSize={12} fontWeight={700}>
                  {getBaeSokName()} 배속
                </Text>
              </Button>
              <TouchableOpacity
                  style={{ marginTop: 10 }}
                  onPress={() => onPressforward(JANG)}
              >
                <FontAwesomeIcons
                    name="step-backward"
                    size={30}
                    color={color.bible}
                />
              </TouchableOpacity>

              <TouchableOpacity onPress={onPlaySwitch}>
                <FontAwesomeIcons
                    name={isPlaying ? 'pause-circle' : 'play-circle'}
                    style={{ marginTop: 5 }}
                    size={40}
                    color={color.bible}
                />
              </TouchableOpacity>
              <TouchableOpacity
                  style={{ marginTop: 10 }}
                  onPress={() => onPressNext(JANG)}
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
        </Box>
      </>
  );
}
export default memo(PlayFooterLayout);