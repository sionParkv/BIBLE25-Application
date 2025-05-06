import { Box, Button, Slider, Text, VStack } from 'native-base';
import { memo, useEffect, useCallback, useRef, useState } from 'react';
import FontAwesomeIcons from 'react-native-vector-icons/FontAwesome';
import { useBaseStyle, useNativeNavigation } from '../../../hooks';

import { useIsFocused, useFocusEffect } from '@react-navigation/native'; // useFocusEffect 추가
import { AppState, TouchableOpacity, Alert, Platform, BackHandler } from 'react-native';
import TrackPlayer, {
  usePlaybackState,
  useProgress,
  State,
  Event,
  Capability,
  RepeatMode, AppKilledPlaybackBehavior
} from 'react-native-track-player';
import { useDispatch } from 'react-redux';
import { bibleSelectSlice } from '../../../provider/redux/slice';
import { BibleStep } from '../../../utils/define';
import { defaultStorage } from '../../../utils/mmkv';

export const bibleAudioList: string[] = [
  'Gen', 'Exo', 'Lev', 'Num', 'Deu', 'Jos', 'Jdg', 'Rut',
  '1Sa', '2Sa', '1Ki', '2Ki', '1Ch', '2Ch', 'Ezr', 'Neh',
  'Est', 'Job', 'Psa', 'Pro', 'Ecc', 'Son', 'Isa', 'Jer',
  'Lam', 'Eze', 'Dan', 'Hos', 'Joe', 'Amo', 'Oba', 'Jon',
  'Mic', 'Nah', 'Hab', 'Zep', 'Hag', 'Zec', 'Mal', 'Mat',
  'Mar', 'Luk', 'Joh', 'Act', 'Rom', '1Co', '2Co', 'Gal',
  'Eph', 'Phi', 'Col', '1Th', '2Th', '1Ti', '2Ti', 'Tit',
  'Phm', 'Heb', 'Jam', '1Pe', '2Pe', '1Jo', '2Jo', '3Jo',
  'Jud', 'Rev'
];

// 전역 변수
let isProcessingNextChapter = false; // 중복 처리 방지용 플래그

// 플레이어 초기화 함수
const setupPlayer = async (): Promise<boolean> => {
  try {
    // TrackPlayer가 이미 설정되어 있는지 확인
    let isSetup = false;
    try {
      isSetup = await TrackPlayer.isServiceRunning();
    } catch (error) {
      isSetup = false;
    }

    if (!isSetup) {
      await TrackPlayer.setupPlayer({
        autoHandleInterruptions: true,
        waitForBuffer: true,
      });
    }

    // 플레이어 옵션 업데이트
    await TrackPlayer.updateOptions({
      capabilities: [
        Capability.Play,
        Capability.Pause,
        Capability.Stop,
        Capability.SeekTo,
        Capability.Skip,
      ],
      compactCapabilities: [
        Capability.Play,
        Capability.Pause,
      ],
      progressUpdateEventInterval: 1,
      android: {
        appKilledPlaybackBehavior: AppKilledPlaybackBehavior.StopPlaybackAndRemoveNotification,
        alwaysPauseOnInterruption: true,
        stoppingAppPausesPlayback: true,
      },
      notification: {
        channel: {
          id: 'bible-audio',
          name: '성경 오디오',
          importance: 'high',
        },
        stopWithApp: true,
      },
      repeatMode: RepeatMode.Off, // 중요: 반복 모드 비활성화
    });

    console.log("TrackPlayer initialized successfully");
    return true;
  } catch (error) {
    console.error('TrackPlayer 초기화 실패:', error);
    return false;
  }
};

// 플레이어 종료 함수 추가 (중요!)
const stopAndResetPlayer = async () => {
  try {
    const isPlaying = await TrackPlayer.getState() === State.Playing;
    if (isPlaying) {
      await TrackPlayer.pause();
    }
    await TrackPlayer.reset();
    console.log("TrackPlayer stopped and reset successfully");
  } catch (error) {
    console.error('TrackPlayer 종료 실패:', error);
  }
};

interface PlayFooterLayoutProps {
  onTrigger: () => void;
  openSound: boolean;
}

const PlayFooterLayout = ({ onTrigger, openSound }: PlayFooterLayoutProps) => {
  const { color } = useBaseStyle();
  const dispatch = useDispatch();
  const BOOK = defaultStorage.getNumber('bible_book') ?? 1;
  const JANG = defaultStorage.getNumber('bible_jang') ?? 1;

  const [soundSpeed, setSoundSpeed] = useState<number>(1);
  const [autoPlay, setAutoPlay] = useState<boolean>(false);
  const [isPlayerInitialized, setIsPlayerInitialized] = useState<boolean>(false);
  const [enableAutoNext, setEnableAutoNext] = useState<boolean>(true);

  // 이전 값을 기억하기 위한 ref
  const prevBookRef = useRef(BOOK);
  const prevJangRef = useRef(JANG);

  const { navigation } = useNativeNavigation();
  const isFocused = useIsFocused();
  const appState = useRef(AppState.currentState);

  // TrackPlayer 훅
  const playbackState = usePlaybackState();
  const progress = useProgress();

  // 재생 상태 계산
  const isPlaying = playbackState.state === State.Playing;

  // 음원 URL 생성 함수
  const soundUrl = useCallback((book: number, jang: number): string => {
    const baseUrl = process.env.AUDIO_BASE_URL || 'https://your-audio-url.com/';
    return `${baseUrl}${bibleAudioList[book - 1]}${String(
        jang
    ).padStart(3, '0')}.mp3`;
  }, []);

  // 트랙 로딩 함수
  const loadTrack = useCallback(async (book: number, jang: number): Promise<boolean> => {
    try {
      if (!isPlayerInitialized) {
        const initialized = await setupPlayer();
        if (initialized) {
          setIsPlayerInitialized(true);
        } else {
          return false;
        }
      }

      // 현재 큐 리셋
      await TrackPlayer.reset();

      console.log(`Loading track for Book ${book}, Chapter ${jang}`);
      await TrackPlayer.add({
        id: 'bible',
        url: soundUrl(book, jang),
        title: `${bibleAudioList[book - 1]} ${jang}`,
        artist: 'Bible Audio',
        artwork: require('../../../assets/img/bibile25.png'),
      });

      // 재생 속도 설정
      if (soundSpeed !== 1) {
        await TrackPlayer.setRate(soundSpeed);
      }

      return true;
    } catch (error) {
      console.error('트랙 로딩 실패:', error);
      return false;
    }
  }, [isPlayerInitialized, soundSpeed, soundUrl]);

  // 다음 장으로 이동하는 함수
  const onPressNext = useCallback((jang: number) => {
    const curJang = jang + 1;
    const totalJang = BibleStep[BOOK - 1].count;

    let nextBook = BOOK;
    let nextJang = curJang;

    if (curJang > totalJang) {
      if (BOOK === 66) {
        return; // 성경의 끝이면 아무것도 하지 않음
      } else {
        nextBook = BOOK + 1;
        nextJang = 1;
      }
    }

    // MMKV 저장소 업데이트
    defaultStorage.set('bible_book', nextBook);
    defaultStorage.set('bible_jang', nextJang);
    defaultStorage.set('bible_book_connec', nextBook);
    defaultStorage.set('bible_jang_connec', nextJang);

    // Redux 상태 업데이트
    dispatch(
        bibleSelectSlice.actions.changePage({ book: nextBook, jang: nextJang })
    );

    // UI 업데이트
    onTrigger();

    // 자동 재생 트리거
    setAutoPlay(true);
  }, [BOOK, dispatch, onTrigger]);

  // 이전 장으로 이동하는 함수
  const onPressforward = useCallback((jang: number) => {
    const curJang = jang - 1;

    let nextBook = BOOK;
    let nextJang = curJang;

    if (curJang === 0) {
      if (BOOK > 1) {
        nextBook = BOOK - 1;
        nextJang = BibleStep[nextBook - 1].count;
      } else {
        return; // 첫 번째 장이면 아무것도 하지 않음
      }
    }

    // MMKV 저장소 업데이트
    defaultStorage.set('bible_book', nextBook);
    defaultStorage.set('bible_jang', nextJang);
    defaultStorage.set('bible_book_connec', nextBook);
    defaultStorage.set('bible_jang_connec', nextJang);

    // Redux 상태 업데이트
    dispatch(
        bibleSelectSlice.actions.changePage({ book: nextBook, jang: nextJang })
    );

    // UI 업데이트
    onTrigger();

    // 자동 재생 트리거
    setAutoPlay(true);
  }, [BOOK, dispatch, onTrigger]);

  // 슬라이더 값 변경 핸들러
  const onSliderValueChanged = useCallback(async (value: number) => {
    try {
      if (!isPlayerInitialized) {
        await setupPlayer();
        setIsPlayerInitialized(true);
      }

      await TrackPlayer.seekTo(value);
    } catch (error) {
      console.error('슬라이더 값 변경 오류:', error);
    }
  }, [isPlayerInitialized]);

  // 재생 속도 변경 함수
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
      await TrackPlayer.setRate(newSpeed);
      setSoundSpeed(newSpeed);
      defaultStorage.set("last_audio_speed", newSpeed);
    } catch (error) {
      console.error('속도 변경 오류:', error);
    }
  };

  // 재생 속도 표시 이름 가져오기
  const getBaeSokName = useCallback((): string => {
    let name = '1';
    if (soundSpeed === 1) {
      name = '1';
    } else if (soundSpeed === 1.2) {
      name = '2';
    } else if (soundSpeed === 1.5) {
      name = '4';
    }
    return name;
  }, [soundSpeed]);

  // 자동 다음 장 토글 함수
  const toggleAutoNext = useCallback(() => {
    const newValue = !enableAutoNext;
    setEnableAutoNext(newValue);
    defaultStorage.set("auto_next_chapter_enabled", newValue);
    console.log(`Auto next chapter ${newValue ? 'enabled' : 'disabled'}`);
  }, [enableAutoNext]);

  // 재생/일시정지 토글 함수
  const onPlaySwitch = useCallback(async () => {
    if (!isPlayerInitialized) {
      await setupPlayer();
      setIsPlayerInitialized(true);
    }

    try {
      console.log("Play button pressed, isPlaying:", isPlaying);

      if (isPlaying) {
        await TrackPlayer.pause();
        console.log("Paused playback");
      } else {
        // 재생 전 큐 확인
        const queue = await TrackPlayer.getQueue();
        console.log("Current queue before play:", queue.length);

        if (queue.length === 0) {
          await loadTrack(BOOK, JANG);
        }

        // 재생 시작
        await TrackPlayer.play();
        console.log("Started playback");
      }
    } catch (error) {
      console.error("Play switch error:", error);
      Alert.alert(
          '재생 오류',
          '오디오를 재생하는 동안 문제가 발생했습니다. 다시 시도해주세요.'
      );
    }
  }, [isPlaying, isPlayerInitialized, loadTrack, BOOK, JANG]);

  // 자동 다음 장 처리 함수 - 완전히 새로 작성
  const handleNextChapter = useCallback(async () => {
    // 이미 처리 중이면 중복 실행 방지
    if (isProcessingNextChapter || !enableAutoNext) {
      console.log("Skipping next chapter: already processing or disabled");
      return;
    }

    isProcessingNextChapter = true;
    console.log("Processing next chapter");

    try {
      // 현재 장 정보
      const currentBook = BOOK;
      const currentJang = JANG;
      console.log(`Current chapter: Book ${currentBook}, Chapter ${currentJang}`);

      // 다음 장 계산
      const totalJang = BibleStep[currentBook - 1].count;
      let nextBook = currentBook;
      let nextJang = currentJang + 1;

      if (nextJang > totalJang) {
        if (currentBook === 66) {
          console.log("End of Bible reached, not moving to next chapter");
          isProcessingNextChapter = false;
          return;
        } else {
          nextBook = currentBook + 1;
          nextJang = 1;
        }
      }

      console.log(`Moving to next chapter: Book ${nextBook}, Chapter ${nextJang}`);

      // 일시 정지 먼저
      await TrackPlayer.pause();

      // 트랙 리셋
      await TrackPlayer.reset();

      // MMKV 저장소 업데이트
      defaultStorage.set('bible_book', nextBook);
      defaultStorage.set('bible_jang', nextJang);

      // Redux 상태 업데이트
      dispatch(
          bibleSelectSlice.actions.changePage({ book: nextBook, jang: nextJang })
      );

      // UI 업데이트
      onTrigger();

      // 새 트랙 로드
      await loadTrack(nextBook, nextJang);

      // 재생 시작
      await TrackPlayer.play();
      console.log(`Started playing Book ${nextBook}, Chapter ${nextJang}`);

    } catch (error) {
      console.error("Error handling next chapter:", error);
    } finally {
      setTimeout(() => {
        isProcessingNextChapter = false;
      }, 1000);
    }
  }, [BOOK, JANG, dispatch, enableAutoNext, loadTrack, onTrigger]);

  // 트랙 종료 이벤트 처리
  useEffect(() => {
    if (!isPlayerInitialized) return;

    const trackEndListener = TrackPlayer.addEventListener(Event.PlaybackQueueEnded, () => {
      console.log("PlaybackQueueEnded event triggered");
      if (enableAutoNext) {
        handleNextChapter();
      }
    });

    return () => {
      trackEndListener.remove();
    };
  }, [isPlayerInitialized, handleNextChapter, enableAutoNext]);

  // 트랙 진행률 모니터링을 통한 자동 다음 장 처리
  useEffect(() => {
    if (!isPlayerInitialized || !isPlaying) return;

    // 트랙이 거의 끝에 도달했는지 확인 (남은 시간이 0.5초 미만)
    if (
        progress.position > 0 &&
        progress.duration > 0 &&
        progress.position >= progress.duration - 0.5 &&
        enableAutoNext
    ) {
      console.log(`Progress near end: ${progress.position}/${progress.duration}`);
      handleNextChapter();
    }
  }, [progress.position, progress.duration, isPlaying, isPlayerInitialized, enableAutoNext, handleNextChapter]);

  // 책/장 변경 감지 및 트랙 로드
  useEffect(() => {
    if (!isPlayerInitialized) return;

    // 책이나 장이 변경되었는지 확인
    if (BOOK !== prevBookRef.current || JANG !== prevJangRef.current) {
      console.log(`Book or chapter changed: ${prevBookRef.current}:${prevJangRef.current} -> ${BOOK}:${JANG}`);

      // 값 업데이트
      prevBookRef.current = BOOK;
      prevJangRef.current = JANG;

      // 자동 재생 설정
      setAutoPlay(true);
    }
  }, [BOOK, JANG, isPlayerInitialized]);

  // 자동 재생 처리
  useEffect(() => {
    if (!autoPlay || !isPlayerInitialized) return;

    let isCancelled = false;

    const autoPlayTrack = async () => {
      try {
        if (isProcessingNextChapter) {
          console.log("Next chapter processing in progress, skipping auto play");
          if (!isCancelled) setAutoPlay(false);
          return;
        }

        isProcessingNextChapter = true;
        console.log(`Auto-playing Book ${BOOK}, Chapter ${JANG}`);

        // 트랙 로드 및 재생
        await TrackPlayer.pause();
        await TrackPlayer.reset();

        const success = await loadTrack(BOOK, JANG);
        if (success) {
          // 재생 시작
          await TrackPlayer.play();
          console.log("Auto play started successfully");
        }

        if (!isCancelled) {
          setAutoPlay(false);
        }
      } catch (error) {
        console.error('자동 재생 실패:', error);
        if (!isCancelled) setAutoPlay(false);
      } finally {
        setTimeout(() => {
          isProcessingNextChapter = false;
        }, 1000);
      }
    };

    autoPlayTrack();

    return () => {
      isCancelled = true;
    };
  }, [autoPlay, isPlayerInitialized, BOOK, JANG, loadTrack]);

  // 화면 포커스 변경 감지 (화면 이탈 시 오디오 정지를 위한 핵심 코드)
  useFocusEffect(
      useCallback(() => {
        console.log("Screen focused:", isFocused);

        // 화면에 포커스가 있을 때는 아무 작업 안함

        // 화면에서 나갈 때 실행될 clean-up 함수
        return () => {
          console.log("Screen unfocused, stopping player");
          // 화면을 떠날 때 오디오 정지 및 리셋
          stopAndResetPlayer();
        };
      }, [isFocused])
  );

  // 뒤로가기 버튼 처리 - 안드로이드 전용
  useEffect(() => {
    let backHandler: { remove: () => void } | null = null;

    if (Platform.OS === 'android') {
      backHandler = BackHandler.addEventListener('hardwareBackPress', () => {
        console.log("Hardware back button pressed");

        // 상태와 관계없이 항상 오디오 종료 및 리셋
        stopAndResetPlayer().then(() => {
          console.log("Audio stopped and reset by back button");
        }).catch((error) => {
          console.error("Error stopping audio on back button:", error);
        });

        // 기본 뒤로가기 동작 허용 (false 반환)
        return false;
      });
    }

    return () => {
      if (Platform.OS === 'android' && backHandler) {
        backHandler.remove();
      }
    };
  }, []);

  // 컴포넌트 초기화
  useEffect(() => {
    let isMounted = true;

    const initialize = async () => {
      try {
        // 플레이어 초기 설정
        const isSetup = await setupPlayer();
        if (isMounted && isSetup) {
          setIsPlayerInitialized(true);

          // 비반복 모드 명시적 설정
          await TrackPlayer.setRepeatMode(RepeatMode.Off);

          // 현재 장 로드
          await loadTrack(BOOK, JANG);

          // 저장된 재생 속도 불러오기
          const savedSpeed = defaultStorage.getNumber("last_audio_speed") ?? 1;
          if (savedSpeed !== 1) {
            setSoundSpeed(savedSpeed);
            await TrackPlayer.setRate(savedSpeed);
          }

          // 자동 다음 장 설정 불러오기
          const savedAutoNext = defaultStorage.getBoolean("auto_next_chapter_enabled");
          if (savedAutoNext !== undefined) {
            setEnableAutoNext(savedAutoNext);
          }

          // 초기값 설정
          prevBookRef.current = BOOK;
          prevJangRef.current = JANG;
        }
      } catch (error) {
        console.error("Error initializing player:", error);
      }
    };

    initialize();

    // 컴포넌트 언마운트 시 플레이어 정지
    return () => {
      isMounted = false;
      stopAndResetPlayer();
    };
  }, [BOOK, JANG, loadTrack]);

  // UI 렌더링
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
};

export default memo(PlayFooterLayout);