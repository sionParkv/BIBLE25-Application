import TrackPlayer, {Event, State, RepeatMode, AppKilledPlaybackBehavior} from 'react-native-track-player';
import { Platform, AppState } from 'react-native';
import {defaultStorage} from "../utils/mmkv";
import {BibleStep} from "../utils/define";
import {illdocSelectSlice, bibleSelectSlice} from "../provider/redux/slice";
import {store} from "../provider/redux/store";
import {bibleAudioList} from "../components/layout/footer/playFooter";

// 전역 변수
let processingChapter = false;
let processingTimer = null;
let lastProcessTimestamp = 0;
let lastChapterInfo = { book: 0, jang: 0 };
let appState = 'active';
let backgroundEventCount = 0; // 백그라운드 이벤트 카운터 추가

// 플래그 초기화 함수
const clearProcessingFlags = () => {
  processingChapter = false;
  if (processingTimer) {
    clearTimeout(processingTimer);
    processingTimer = null;
  }
};

// 음원 URL 생성 함수
const createSoundUrl = (book, jang) => {
  const baseUrl = process.env.AUDIO_BASE_URL || 'https://your-audio-url.com/';
  return `${baseUrl}${bibleAudioList[book - 1]}${String(jang).padStart(3, "0")}.mp3`;
};

// 트랙 로드 함수
const loadTrack = async (book, jang) => {
  try {
    console.log(`Loading track for Book ${book}, Chapter ${jang}`);

    // 트랙 리셋 (이전 트랙 완전 제거)
    await TrackPlayer.reset();

    // 반복 모드 명시적 비활성화 (중요)
    await TrackPlayer.setRepeatMode(RepeatMode.Off);

    // URL 생성
    const url = createSoundUrl(book, jang);

    // 트랙 추가
    await TrackPlayer.add({
      id: "bible",
      url: url,
      title: `${bibleAudioList[book - 1]} ${jang}`,
      artist: "성경",
      artwork: require('../assets/img/bibile25.png'),
    });

    // 재생 속도 설정
    const soundSpeed = defaultStorage.getNumber("last_audio_speed") ?? 1;
    if (soundSpeed !== 1) {
      await TrackPlayer.setRate(soundSpeed);
    }

    return true;
  } catch (error) {
    console.error("Error loading track:", error);
    return false;
  }
};

// 안전한 타임아웃 설정
const safeSetTimeout = (callback, delay) => {
  if (processingTimer) {
    clearTimeout(processingTimer);
  }
  processingTimer = setTimeout(() => {
    callback();
    processingTimer = null;
  }, delay);
};

// 다음 장으로 이동하는 함수
const moveToNextChapter = async () => {
  const now = Date.now();

  // 5초 이상 지났으면 플래그 강제 초기화
  if (processingChapter && now - lastProcessTimestamp > 5000) {
    console.log("Force clearing stuck processing flag");
    clearProcessingFlags();
  }

  // 이미 처리 중이면 중복 실행 방지
  if (processingChapter) {
    console.log("Already processing chapter change, skipping");
    return;
  }

  // 처리 시작
  processingChapter = true;
  lastProcessTimestamp = now;
  console.log("Starting to process next chapter");

  try {
    // 자동 다음 장 설정 확인
    const autoNextEnabled = defaultStorage.getBoolean("auto_next_chapter_enabled") ?? false;

    // 현재 플레이어가 성경일독인지 확인 (중요!)
    const isIlldocPlayer = defaultStorage.getBoolean("is_illdoc_player") ?? false;

    // 성경일독 플레이어 또는 자동 재생이 비활성화된 경우 작업 중단
    if (isIlldocPlayer || !autoNextEnabled) {
      console.log(`Auto next chapter skipped: isIlldocPlayer=${isIlldocPlayer}, autoNextEnabled=${autoNextEnabled}`);
      clearProcessingFlags();
      return;
    }

    // 현재 장 정보 가져오기
    const currentBook = defaultStorage.getNumber("bible_book") ?? 1;
    const currentJang = defaultStorage.getNumber("bible_jang") ?? 1;

    // 중복 처리 방지 - 이미 같은 장에서 다음 장으로 이동 중인지 확인
    if (lastChapterInfo.book === currentBook && lastChapterInfo.jang === currentJang) {
      // 최근에 처리했으면 (3초 이내) 스킵
      if (now - lastProcessTimestamp < 3000) {
        console.log(`Already processed Book ${currentBook}, Chapter ${currentJang} recently`);
        clearProcessingFlags();
        return;
      }
    }

    // 다음 장 계산
    let nextBook = currentBook;
    let nextJang = currentJang + 1;

    // 책의 마지막 장인 경우
    const totalJang = BibleStep[currentBook - 1]?.count || 1;
    if (nextJang > totalJang) {
      if (currentBook === 66) {
        console.log("End of Bible reached");
        clearProcessingFlags();
        return;
      } else {
        nextBook = currentBook + 1;
        nextJang = 1;
      }
    }

    console.log(`Moving to: Book ${nextBook}, Chapter ${nextJang} (from ${currentBook}:${currentJang})`);

    // 마지막 처리 장 정보 업데이트
    lastChapterInfo = { book: currentBook, jang: currentJang };

    // 현재 재생 중인 트랙 정지
    await TrackPlayer.pause();
    await TrackPlayer.reset(); // 완전 초기화

    // 반복 모드 명시적 비활성화 (중요)
    await TrackPlayer.setRepeatMode(RepeatMode.Off);

    // MMKV 저장소 업데이트
    defaultStorage.set("bible_book", nextBook);
    defaultStorage.set("bible_jang", nextJang);
    defaultStorage.set("bible_book_connec", nextBook);
    defaultStorage.set("bible_jang_connec", nextJang);

    // 성경 플레이어 플래그 유지 (자동 재생이 가능한 상태)
    defaultStorage.set("is_illdoc_player", false);
    defaultStorage.set("auto_next_chapter_enabled", true);

    // Redux 상태 업데이트
    try {
      store.dispatch(bibleSelectSlice.actions.changePage({ book: nextBook, jang: nextJang }));
      store.dispatch(illdocSelectSlice.actions.changePage({ book: nextBook, jang: nextJang }));
    } catch (error) {
      console.error("Redux dispatch error:", error);
    }

    // 트랙 로드
    const success = await loadTrack(nextBook, nextJang);

    // 재생 시작
    if (success) {
      await TrackPlayer.play();
      console.log("Started playback of next chapter");
    }

    // 플래그 정리 - 일정 시간 후 처리
    setTimeout(() => {
      processingChapter = false;
      console.log("Cleared processing flag");
    }, 2000);

  } catch (error) {
    console.error("Error handling next chapter:", error);
    clearProcessingFlags();

    // 오류 시 재시도
    setTimeout(() => {
      console.log("Retrying after error");
      moveToNextChapter();
    }, 3000);
  }
};

// 노드 스타일로 export
module.exports = async function() {
  try {
    console.log("PlaybackService started");

    // 초기화
    clearProcessingFlags();
    lastChapterInfo = { book: 0, jang: 0 };
    backgroundEventCount = 0;
    appState = 'active';

    // 반복 모드 비활성화
    try {
      await TrackPlayer.updateOptions({
        repeatMode: RepeatMode.Off,
        android: {
          appKilledPlaybackBehavior: AppKilledPlaybackBehavior.StopPlaybackAndRemoveNotification,
        },
        notification: {
          stopWithApp: true,
        }
      });
      console.log("RepeatMode disabled");
      await TrackPlayer.setRepeatMode(RepeatMode.Off);
    } catch (error) {
      console.error("Error setting repeat mode:", error);
    }

    // 앱 상태 관찰
    const appStateSubscription = AppState.addEventListener('change', async (nextAppState) => {
      console.log('App state changed from', appState, 'to', nextAppState);

      // 백그라운드로 전환 시
      if (appState === 'active' && nextAppState === 'background') {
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

          // 백그라운드 진입 시 종료 리스너 등록 (추가 안전장치)
          if (Platform.OS === 'android') {
            try {
              // 앱이 종료될 가능성이 있는 경우를 대비한 추가 정리 코드
              setTimeout(() => {
                // 일정 시간 후 백그라운드 상태 확인
                if (AppState.currentState === 'background') {
                  console.log("Still in background - preparing for possible kill");
                  // 안드로이드에서 앱이 강제 종료될 때 정리할 작업
                  TrackPlayer.pause().catch(() => {});
                }
              }, 1000);
            } catch (error) {
              console.error("Error in background kill handler:", error);
            }
          }

          // 이벤트 카운터 초기화
          backgroundEventCount = 0;
        } catch (error) {
          console.error("Error setting options on background:", error);
        }
      }

      appState = nextAppState;
    });

    // 재생 완료 이벤트 - 성경일독 플레이어 트랙 리셋 추가
    const queueEndListener = TrackPlayer.addEventListener(Event.PlaybackQueueEnded, async () => {
      console.log("PlaybackQueueEnded event");

      // 성경일독 플레이어 확인
      const isIlldocPlayer = defaultStorage.getBoolean("is_illdoc_player") ?? false;

      if (isIlldocPlayer) {
        console.log("IllDoc player detected - resetting track");

        try {
          // 성경일독의 경우 트랙 즉시 리셋
          await TrackPlayer.reset();
          console.log("Track reset successfully for IllDoc player");

          // 자동 재생 비활성화 유지
          defaultStorage.set("auto_next_chapter_enabled", false);
          return;
        } catch (error) {
          console.error("Error resetting track for IllDoc player:", error);
          return;
        }
      }

      // 자동 재생 설정 확인 (성경 플레이어용)
      const autoNextEnabled = defaultStorage.getBoolean("auto_next_chapter_enabled") ?? false;
      if (!autoNextEnabled) {
        console.log("Auto next chapter disabled");
        return;
      }

      // 백그라운드에서는 이벤트가 중복 발생할 수 있으므로 제한
      if (appState === 'background') {
        backgroundEventCount++;
        if (backgroundEventCount > 1) {
          console.log(`Ignoring duplicate background event #${backgroundEventCount}`);
          return;
        }
      }

      // 성경 플레이어인 경우에만 다음 장 이동
      moveToNextChapter();

      // 일정 시간 후 백그라운드 이벤트 카운터 초기화
      if (appState === 'background') {
        setTimeout(() => {
          backgroundEventCount = 0;
        }, 3000);
      }
    });

    // 트랙 진행 상태 모니터링
    const progressListener = TrackPlayer.addEventListener(Event.PlaybackProgressUpdated, async (info) => {
      // 성경일독 플레이어 확인 - 자동 재생 여부 결정
      const isIlldocPlayer = defaultStorage.getBoolean("is_illdoc_player") ?? false;
      // 자동 재생 설정 확인
      const autoNextEnabled = defaultStorage.getBoolean("auto_next_chapter_enabled") ?? false;

      // 성경일독이거나 자동 재생이 비활성화된 경우 작업 중단
      if (isIlldocPlayer || !autoNextEnabled) {
        return;
      }

      // 백그라운드 상태일 때만 처리
      if (AppState.currentState !== 'active') {
        // 트랙이 끝나기 직전인지 확인 (0.5초 남음)
        if (
            info.position > 0 &&
            info.duration > 0 &&
            info.position >= info.duration - 0.5 &&
            !processingChapter
        ) {
          console.log(`Background mode - Progress near end: ${info.position}/${info.duration}`);
          moveToNextChapter();
        }
      }
    });

    const stateListener = TrackPlayer.addEventListener(Event.PlaybackState, (event) => {
      console.log(`Playback state changed: ${event.state}`);

      // 재생 상태 변경 시마다 반복 모드 확인
      if (event.state === State.Playing) {
        // 성경일독 플레이어 여부 확인
        const isIlldocPlayer = defaultStorage.getBoolean("is_illdoc_player") ?? false;
        console.log(`Current player is ${isIlldocPlayer ? 'IllDoc' : 'Bible'}`);

        // 모든 경우에 항상 반복 모드는 비활성화하고, 대신 자동 재생 설정을 통해 제어
        TrackPlayer.setRepeatMode(RepeatMode.Off).catch(e => {
          console.error("Error setting repeat mode on state change:", e);
        });
      }
    });

    // 에러 이벤트
    const errorListener = TrackPlayer.addEventListener(Event.PlaybackError, (event) => {
      console.error("Playback error:", event);
      clearProcessingFlags();
    });

    return () => {
      // 리소스 정리
      queueEndListener.remove();
      stateListener.remove();
      errorListener.remove();
      appStateSubscription.remove();
      clearProcessingFlags();
    };

  } catch (error) {
    console.error("Error in PlaybackService:", error);
    clearProcessingFlags();
  }
};