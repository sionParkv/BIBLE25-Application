import { Box, Button, Slider, Text, VStack } from 'native-base';
import { memo, useEffect, useCallback, useRef, useState } from 'react';
import FontAwesomeIcons from 'react-native-vector-icons/FontAwesome';
import { useBaseStyle, useNativeNavigation } from '../../../hooks';

import { useIsFocused, useFocusEffect } from '@react-navigation/native';
import { AppState, TouchableOpacity, Alert, Platform, BackHandler } from 'react-native';
import TrackPlayer, {
  usePlaybackState,
  useProgress,
  State,
  Event,
  Capability,
  RepeatMode,
  AppKilledPlaybackBehavior
} from 'react-native-track-player';
import { useDispatch } from 'react-redux';
import { bibleSelectSlice, illdocSelectSlice } from '../../../provider/redux/slice';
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
      repeatMode: RepeatMode.Off, // 기본 반복 모드 비활성화, 자동 재생은 별도 로직으로 처리
    });

    // 성경 플레이어임을 표시 (성경일독과 구분)
    defaultStorage.set("is_illdoc_player", false);

    // 자동 재생 기능 활성화
    defaultStorage.set("auto_next_chapter_enabled", true);

    // 명시적으로 반복 모드 비활성화
    await TrackPlayer.setRepeatMode(RepeatMode.Off);

    console.log("TrackPlayer initialized successfully - PlayFooterLayout with auto next enabled");
    return true;
  } catch (error) {
    console.error('TrackPlayer 초기화 실패:', error);
    return false;
  }
};

// 플레이어 종료 함수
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

  // 통합된 저장소 키 사용 - 중요: 두 키를 모두 확인
  const BOOK = defaultStorage.getNumber('bible_book') ??
      defaultStorage.getNumber('bible_book_connec') ?? 1;
  const JANG = defaultStorage.getNumber('bible_jang') ??
      defaultStorage.getNumber('bible_jang_connec') ?? 1;

  // 로컬 상태 관리
  const [soundSpeed, setSoundSpeed] = useState<number>(1);
  const [autoPlay, setAutoPlay] = useState<boolean>(false);
  const [isPlayerInitialized, setIsPlayerInitialized] = useState<boolean>(false);
  const [enableAutoNext, setEnableAutoNext] = useState<boolean>(true); // 자동 재생 기본 활성화
  const [isProcessingAction, setIsProcessingAction] = useState<boolean>(false);

  // 이전 값을 기억하기 위한 ref
  const prevBookRef = useRef(BOOK);
  const prevJangRef = useRef(JANG);

  // 네비게이션 및 화면 포커스 상태
  const { navigation } = useNativeNavigation();
  const isFocused = useIsFocused();
  const appStateRef = useRef(AppState.currentState);

  // TrackPlayer 훅
  const playbackState = usePlaybackState();
  const progress = useProgress();

  // 재생 상태 계산
  const isPlaying = playbackState.state === State.Playing;

  // ====================== 새로 추가: 통합 상태 동기화 함수 ======================
  // MMKV 저장소와 Redux 상태를 모두 동기화하는 핵심 함수
  const syncBibleState = useCallback((book, jang) => {
    console.log(`syncBibleState: ${book}권 ${jang}장으로 상태 동기화 (PlayFooterLayout)`);

    // 모든 MMKV 키를 동기화 - 두 버전의 키를 모두 업데이트
    defaultStorage.set("bible_book", book);
    defaultStorage.set("bible_jang", jang);
    defaultStorage.set("bible_book_connec", book);
    defaultStorage.set("bible_jang_connec", jang);

    // 마지막 오디오 상태도 함께 업데이트
    defaultStorage.set("last_audio_book", book);
    defaultStorage.set("last_audio_jang", jang);

    // 성경 플레이어임을 표시 (성경일독과 구분)
    defaultStorage.set("is_illdoc_player", false);

    // 자동 재생 기능 활성화 (성경에서는 자동 재생 활성화)
    defaultStorage.set("auto_next_chapter_enabled", enableAutoNext);

    // 모든 Redux 슬라이스 동기화 - 두 컴포넌트에서 모두 사용하는 슬라이스
    try {
      dispatch(
          bibleSelectSlice.actions.changePage({
            book: book,
            jang: jang,
          })
      );

      dispatch(
          illdocSelectSlice.actions.changePage({
            book: book,
            jang: jang,
          })
      );
    } catch (error) {
      console.error("Redux 상태 업데이트 오류:", error);
    }

    // 참조값 업데이트
    prevBookRef.current = book;
    prevJangRef.current = jang;
  }, [dispatch, enableAutoNext]);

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

      // 명시적으로 반복 모드 비활성화
      await TrackPlayer.setRepeatMode(RepeatMode.Off);

      // 성경 플레이어임을 표시 (성경일독과 구분)
      defaultStorage.set("is_illdoc_player", false);

      // 자동 재생 기능 활성화 (성경에서는 자동 재생 활성화)
      defaultStorage.set("auto_next_chapter_enabled", enableAutoNext);

      return true;
    } catch (error) {
      console.error('트랙 로딩 실패:', error);
      return false;
    }
  }, [isPlayerInitialized, soundSpeed, soundUrl, enableAutoNext]);

  // 다음 장으로 이동하는 함수 - 개선됨
  const onPressNext = useCallback(async (jang: number) => {
    if (isProcessingAction) {
      console.log("이미 처리 중인 작업이 있습니다");
      return;
    }

    try {
      setIsProcessingAction(true);

      // 최신 MMKV 값 확인 (화면 간 이동 시 값이 변경됐을 수 있음)
      const currentBook = defaultStorage.getNumber("bible_book") ??
          defaultStorage.getNumber("bible_book_connec") ?? BOOK;
      const currentJang = defaultStorage.getNumber("bible_jang") ??
          defaultStorage.getNumber("bible_jang_connec") ?? JANG;

      console.log(`현재 상태: ${currentBook}권 ${currentJang}장`);

      const curJang = jang + 1;
      const totalJang = BibleStep[currentBook - 1]?.count ?? 1;

      let nextBook = currentBook;
      let nextJang = curJang;

      if (curJang > totalJang) {
        if (currentBook === 66) {
          console.log("성경의 마지막 장에 도달했습니다");
          setTimeout(() => {
            setIsProcessingAction(false);
          }, 500);
          return; // 마지막 책의 마지막 장이면 아무것도 하지 않음
        } else {
          nextBook = currentBook + 1;
          nextJang = 1;
        }
      }

      console.log(`다음 장으로 이동: ${nextBook}권 ${nextJang}장`);

      // 일시 정지 먼저
      await TrackPlayer.pause();

      // 트랙 리셋
      await TrackPlayer.reset();

      // 성경 플레이어임을 표시 (성경일독과 구분)
      defaultStorage.set("is_illdoc_player", false);

      // 자동 재생 기능 활성화 (성경에서는 자동 재생 활성화)
      defaultStorage.set("auto_next_chapter_enabled", enableAutoNext);

      // 상태 동기화
      syncBibleState(nextBook, nextJang);

      // UI 업데이트
      onTrigger();

      // 자동 재생 트리거
      setAutoPlay(true);
    } catch (error) {
      console.error("다음 장 처리 중 오류 발생:", error);
    } finally {
      setTimeout(() => {
        setIsProcessingAction(false);
      }, 1000);
    }
  }, [BOOK, JANG, syncBibleState, onTrigger, enableAutoNext]);

  // 이전 장으로 이동하는 함수 - 개선됨
  const onPressforward = useCallback(async (jang: number) => {
    if (isProcessingAction) {
      console.log("이미 처리 중인 작업이 있습니다");
      return;
    }

    try {
      setIsProcessingAction(true);

      // 최신 MMKV 값 확인 (화면 간 이동 시 값이 변경됐을 수 있음)
      const currentBook = defaultStorage.getNumber("bible_book") ??
          defaultStorage.getNumber("bible_book_connec") ?? BOOK;
      const currentJang = defaultStorage.getNumber("bible_jang") ??
          defaultStorage.getNumber("bible_jang_connec") ?? JANG;

      console.log(`현재 상태: ${currentBook}권 ${currentJang}장`);

      const curJang = jang - 1;

      let nextBook = currentBook;
      let nextJang = curJang;

      if (curJang === 0) {
        if (currentBook > 1) {
          nextBook = currentBook - 1;
          nextJang = BibleStep[nextBook - 1]?.count ?? 1;
        } else {
          console.log("성경의 첫 장에 도달했습니다");
          setTimeout(() => {
            setIsProcessingAction(false);
          }, 500);
          return; // 첫 번째 장이면 아무것도 하지 않음
        }
      }

      console.log(`이전 장으로 이동: ${nextBook}권 ${nextJang}장`);

      // 일시 정지 먼저
      await TrackPlayer.pause();

      // 트랙 리셋
      await TrackPlayer.reset();

      // 성경 플레이어임을 표시 (성경일독과 구분)
      defaultStorage.set("is_illdoc_player", false);

      // 자동 재생 기능 활성화 (성경에서는 자동 재생 활성화)
      defaultStorage.set("auto_next_chapter_enabled", enableAutoNext);

      // 상태 동기화
      syncBibleState(nextBook, nextJang);

      // UI 업데이트
      onTrigger();

      // 자동 재생 트리거
      setAutoPlay(true);
    } catch (error) {
      console.error("이전 장 처리 중 오류 발생:", error);
    } finally {
      setTimeout(() => {
        setIsProcessingAction(false);
      }, 1000);
    }
  }, [BOOK, JANG, syncBibleState, onTrigger, enableAutoNext]);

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
  const changeBasuk = useCallback(async (baesok: number) => {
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
  }, []);

  // 재생 속도 표시 이름 가져오기
  const getBaeSokName = useCallback((): string => {
    switch (soundSpeed) {
      case 1: return '1';
      case 1.2: return '2';
      case 1.5: return '4';
      default: return '1';
    }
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
    // 이미 처리 중일 경우, 타이머를 확인하고 너무 오래 지났으면 강제로 초기화
    if (isProcessingAction) {
      console.log("이미 처리 중인 작업이 있습니다");
      // 5초 이상 처리 중인 상태라면 강제로 초기화 (일시 정지 버튼은 빨리 반응해야 함)
      const forceResetTimer = setTimeout(() => {
        console.log("강제로 처리 상태 초기화");
        setIsProcessingAction(false);
      }, 500);
      return;
    }

    if (!isPlayerInitialized) {
      console.log("플레이어가 초기화되지 않았습니다");

      try {
        const initialized = await setupPlayer();
        if (!initialized) {
          Alert.alert(
              '초기화 오류',
              '오디오 플레이어를 초기화할 수 없습니다. 다시 시도해주세요.'
          );
          return;
        }
        setIsPlayerInitialized(true);
      } catch (error) {
        console.error("플레이어 초기화 오류:", error);
        return;
      }
    }

    try {
      setIsProcessingAction(true);
      console.log("Play button pressed, isPlaying:", isPlaying);

      // 최신 MMKV 값 확인 (화면 간 이동 시 값이 변경됐을 수 있음)
      const currentBook = defaultStorage.getNumber("bible_book") ??
          defaultStorage.getNumber("bible_book_connec") ?? BOOK;
      const currentJang = defaultStorage.getNumber("bible_jang") ??
          defaultStorage.getNumber("bible_jang_connec") ?? JANG;

      // 성경 플레이어임을 표시 (성경일독과 구분)
      defaultStorage.set("is_illdoc_player", false);

      // 자동 재생 기능 활성화 (성경에서는 자동 재생 활성화)
      defaultStorage.set("auto_next_chapter_enabled", enableAutoNext);

      if (isPlaying) {
        await TrackPlayer.pause();
        console.log("Paused playback");

        // 일시 정지 완료 후 즉시 처리 상태 초기화 (중요)
        setIsProcessingAction(false);
        return;
      } else {
        // 재생 전 큐 확인
        const queue = await TrackPlayer.getQueue();
        console.log("Current queue before play:", queue.length);

        if (queue.length === 0) {
          // 트랙 로드
          const success = await loadTrack(currentBook, currentJang);
          if (!success) {
            Alert.alert(
                '로딩 오류',
                '오디오 트랙을 로드할 수 없습니다. 다시 시도해주세요.'
            );
            setIsProcessingAction(false);
            return;
          }
        }

        // 명시적으로 반복 모드 비활성화
        await TrackPlayer.setRepeatMode(RepeatMode.Off);

        // 재생 시작
        await TrackPlayer.play();
        console.log("Started playback");

        // 상태 동기화 - 현재 재생 중인 트랙으로 상태 업데이트
        syncBibleState(currentBook, currentJang);
      }
    } catch (error) {
      console.error("Play switch error:", error);
      Alert.alert(
          '재생 오류',
          '오디오를 재생하는 동안 문제가 발생했습니다. 다시 시도해주세요.'
      );
    } finally {
      // 즉시 처리 상태 초기화 (일시 정지/재생 버튼은 즉시 반응해야 함)
      setTimeout(() => {
        setIsProcessingAction(false);
      }, 300); // 타이머 시간 단축
    }
  }, [isPlaying, isPlayerInitialized, loadTrack, BOOK, JANG, syncBibleState, enableAutoNext, isProcessingAction]);

  // 자동 다음 장 처리 함수 - 완전히 개선됨
  const handleNextChapter = useCallback(async () => {
    // 이미 처리 중이면 중복 실행 방지
    if (isProcessingAction || !enableAutoNext) {
      console.log("Skipping next chapter: already processing or disabled");
      return;
    }

    setIsProcessingAction(true);
    console.log("Processing next chapter");

    try {
      // 최신 MMKV 값 확인 (화면 간 이동 시 값이 변경됐을 수 있음)
      const currentBook = defaultStorage.getNumber("bible_book") ??
          defaultStorage.getNumber("bible_book_connec") ?? BOOK;
      const currentJang = defaultStorage.getNumber("bible_jang") ??
          defaultStorage.getNumber("bible_jang_connec") ?? JANG;

      console.log(`Current chapter: Book ${currentBook}, Chapter ${currentJang}`);

      // 다음 장 계산
      const totalJang = BibleStep[currentBook - 1]?.count ?? 1;
      let nextBook = currentBook;
      let nextJang = currentJang + 1;

      if (nextJang > totalJang) {
        if (currentBook === 66) {
          console.log("End of Bible reached, not moving to next chapter");
          setIsProcessingAction(false);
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

      // 성경 플레이어임을 표시 (성경일독과 구분)
      defaultStorage.set("is_illdoc_player", false);

      // 자동 재생 기능 활성화 (성경에서는 자동 재생 활성화)
      defaultStorage.set("auto_next_chapter_enabled", enableAutoNext);

      // 상태 동기화
      syncBibleState(nextBook, nextJang);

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
        setIsProcessingAction(false);
      }, 1000);
    }
  }, [BOOK, JANG, enableAutoNext, loadTrack, onTrigger, syncBibleState, isProcessingAction]);

  // 트랙 종료 이벤트 처리
  useEffect(() => {
    if (!isPlayerInitialized) return;

    const trackEndListener = TrackPlayer.addEventListener(Event.PlaybackQueueEnded, () => {
      console.log("PlaybackQueueEnded event triggered");
      if (enableAutoNext && !isProcessingAction) {
        // 다음 장으로 이동
        handleNextChapter();
      }
    });

    return () => {
      trackEndListener.remove();
    };
  }, [isPlayerInitialized, handleNextChapter, enableAutoNext, isProcessingAction]);

  // 트랙 진행률 모니터링을 통한 자동 다음 장 처리 - 안전장치
  useEffect(() => {
    if (!isPlayerInitialized || !isPlaying) return;

    // 트랙이 거의 끝에 도달했는지 확인 (남은 시간이 0.5초 미만)
    if (
        progress.position > 0 &&
        progress.duration > 0 &&
        progress.position >= progress.duration - 0.5 &&
        enableAutoNext &&
        !isProcessingAction
    ) {
      console.log(`Progress near end: ${progress.position}/${progress.duration}`);
      handleNextChapter();
    }
  }, [progress.position, progress.duration, isPlaying, isPlayerInitialized, enableAutoNext, handleNextChapter, isProcessingAction]);

  // 화면 포커스 변경 감지 및 상태 동기화
  useFocusEffect(
      useCallback(() => {
        console.log("Screen focused:", isFocused);

        // 화면에 포커스가 있을 때 성경 플레이어임을 표시
        defaultStorage.set("is_illdoc_player", false);
        defaultStorage.set("auto_next_chapter_enabled", enableAutoNext);

        // 화면에 포커스가 있을 때 상태 동기화 확인
        if (isPlayerInitialized) {
          // 최신 저장된 값 확인
          const storedBook = defaultStorage.getNumber("bible_book") ??
              defaultStorage.getNumber("bible_book_connec") ?? BOOK;
          const storedJang = defaultStorage.getNumber("bible_jang") ??
              defaultStorage.getNumber("bible_jang_connec") ?? JANG;

          // 현재 redux/local 상태와 저장된 값이 다른지 확인
          if (storedBook !== BOOK || storedJang !== JANG) {
            console.log(`화면 포커스 시 상태 불일치 감지: ${BOOK}:${JANG} → ${storedBook}:${storedJang}`);

            // 값 동기화
            syncBibleState(storedBook, storedJang);
          }
        }

        // 화면에서 나갈 때 실행될 clean-up 함수
        return () => {
          console.log("Screen unfocused, stopping player");
          // 화면을 떠날 때 오디오 정지 및 리셋
          stopAndResetPlayer().then(() => {
            console.log("Player stopped and reset on screen unfocus");
          });
        };
      }, [BOOK, JANG, isPlayerInitialized, syncBibleState, enableAutoNext])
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

  // 책/장 변경 감지 및 자동 재생 처리
  useEffect(() => {
    if (!isPlayerInitialized) return;

    // 책이나 장이 변경되었는지 확인
    if (BOOK !== prevBookRef.current || JANG !== prevJangRef.current) {
      console.log(`Book or chapter changed: ${prevBookRef.current}:${prevJangRef.current} → ${BOOK}:${JANG}`);

      // 참조값 업데이트
      prevBookRef.current = BOOK;
      prevJangRef.current = JANG;

      // 자동 재생 설정
      setAutoPlay(true);
    }
  }, [BOOK, JANG, isPlayerInitialized]);

  // 자동 재생 처리
  useEffect(() => {
    if (!autoPlay || !isPlayerInitialized || !openSound) return;

    let isCancelled = false;

    const autoPlayTrack = async () => {
      // 이미 처리 중인 작업이 있는지 확인
      if (isProcessingAction) {
        console.log("이미 처리 중인 작업이 있어 자동 재생을 스킵합니다");
        if (!isCancelled) setAutoPlay(false);
        return;
      }

      try {
        setIsProcessingAction(true);

        // 최신 MMKV 값 확인 (화면 간 이동 시 값이 변경됐을 수 있음)
        const currentBook = defaultStorage.getNumber("bible_book") ??
            defaultStorage.getNumber("bible_book_connec") ?? BOOK;
        const currentJang = defaultStorage.getNumber("bible_jang") ??
            defaultStorage.getNumber("bible_jang_connec") ?? JANG;

        console.log(`Auto-playing Book ${currentBook}, Chapter ${currentJang}`);

        // 성경 플레이어임을 표시 (성경일독과 구분)
        defaultStorage.set("is_illdoc_player", false);

        // 자동 재생 기능 활성화 (성경에서는 자동 재생 활성화)
        defaultStorage.set("auto_next_chapter_enabled", enableAutoNext);

        // 트랙 로드 및 재생
        await TrackPlayer.pause();
        await TrackPlayer.reset();

        const success = await loadTrack(currentBook, currentJang);
        if (success) {
          // 재생 시작
          await TrackPlayer.play();
          console.log("Auto play started successfully");

          // 현재 재생 중인 트랙으로 상태 동기화
          syncBibleState(currentBook, currentJang);
        }

        if (!isCancelled) {
          setAutoPlay(false);
        }
      } catch (error) {
        console.error('자동 재생 실패:', error);
        if (!isCancelled) setAutoPlay(false);
      } finally {
        setTimeout(() => {
          setIsProcessingAction(false);
        }, 1000);
      }
    };

    autoPlayTrack();

    return () => {
      isCancelled = true;
    };
  }, [autoPlay, isPlayerInitialized, BOOK, JANG, loadTrack, syncBibleState, openSound, isProcessingAction, enableAutoNext]);

  // 컴포넌트 초기화
  useEffect(() => {
    let isMounted = true;

    const initialize = async () => {
      try {
        // 플레이어 초기 설정
        const isSetup = await setupPlayer();
        if (isMounted && isSetup) {
          setIsPlayerInitialized(true);

          // 명시적 반복 모드 비활성화
          await TrackPlayer.setRepeatMode(RepeatMode.Off);

          // 저장된 재생 속도 불러오기
          const savedSpeed = defaultStorage.getNumber("last_audio_speed") ?? 1;
          if (savedSpeed !== 1) {
            setSoundSpeed(savedSpeed);
            await TrackPlayer.setRate(savedSpeed);
          }

          // 자동 다음 장 설정 불러오기 - 기본값 true로 설정
          const savedAutoNext = defaultStorage.getBoolean("auto_next_chapter_enabled");
          if (savedAutoNext !== undefined) {
            setEnableAutoNext(savedAutoNext);
          } else {
            // 기본값을 true로 설정
            setEnableAutoNext(true);
            defaultStorage.set("auto_next_chapter_enabled", true);
          }

          // 성경 플레이어임을 표시 (성경일독과 구분)
          defaultStorage.set("is_illdoc_player", false);

          // 초기값 설정
          prevBookRef.current = BOOK;
          prevJangRef.current = JANG;
        }
      } catch (error) {
        console.error("Error initializing player:", error);
      }
    };

    initialize();

    // 앱 상태 변경 감지
    const subscription = AppState.addEventListener("change", async (nextAppState) => {
      console.log("App state changed from", appStateRef.current, "to", nextAppState);

      // 앱이 백그라운드로 이동할 때
      if (appStateRef.current === 'active' &&
          (nextAppState === 'background' || nextAppState === 'inactive')) {
        console.log('App moved to background');

        // 백그라운드 진입 시 반복 모드 및 종료 설정 확인
        try {
          // 추가 안전장치: 반복 모드 다시 비활성화 및 앱 종료 시 오디오 종료 설정
          await TrackPlayer.setRepeatMode(RepeatMode.Off);
          await TrackPlayer.updateOptions({
            android: {
              appKilledPlaybackBehavior: AppKilledPlaybackBehavior.StopPlaybackAndRemoveNotification,
            },
            notification: {
              stopWithApp: true,
            }
          });
          console.log("Kill behavior set on background transition");
        } catch (error) {
          console.error("Error setting options on background:", error);
        }
      }

      // 앱이 다시 활성화될 때
      if (appStateRef.current.match(/inactive|background/) && nextAppState === 'active') {
        console.log("App returned to foreground");

        // 성경 플레이어임을 표시 (성경일독과 구분)
        defaultStorage.set("is_illdoc_player", false);
        defaultStorage.set("auto_next_chapter_enabled", enableAutoNext);
      }

      appStateRef.current = nextAppState;
    });

    // 컴포넌트 언마운트 시 플레이어 정지 및 구독 해제
    return () => {
      isMounted = false;
      subscription.remove();
      stopAndResetPlayer();
    };
  }, [BOOK, JANG, enableAutoNext]);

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
                  variant={"bibleoutlined"}
                  marginTop={2}
                  padding={1.4}
                  width={"50"}
                  textAlign={"center"}
                  height={8}
                  onPress={() =>
                      navigation.navigate("HymnScreen", {})
                  }
              >
                <Text
                    color={color.bible}
                    fontSize={13}
                    fontWeight={700}
                >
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