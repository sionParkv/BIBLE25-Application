// src/services/PlaybackService.ts
import TrackPlayer, { Event, State } from 'react-native-track-player';
import { Platform, AppState } from 'react-native';
import {defaultStorage} from "../utils/mmkv";
import {BibleStep} from "../utils/define";
import {illdocSelectSlice} from "../provider/redux/slice";
import {store} from "../provider/redux/store";

// 앱의 현재 상태를 추적
let wasPlayingBeforeBackground = false;
let appState = 'active';
let resumeAttempts = 0;
let backgroundResumeTimer: any = null;
let appStateChangeCount = 0;
let lastAppState = 'active';
let isServiceDestroyed = false;
let setupAttempts = 0;
const MAX_SETUP_ATTEMPTS = 3;

// 서비스 초기화 함수
const resetServiceState = () => {
  wasPlayingBeforeBackground = false;
  appState = 'active';
  resumeAttempts = 0;
  appStateChangeCount = 0;
  lastAppState = 'active';

  if (backgroundResumeTimer) {
    clearInterval(backgroundResumeTimer);
    backgroundResumeTimer = null;
  }
};
const moveToNextChapter = async () => {
  try {
    // 자동 다음 장 설정이 활성화되어 있는지 확인
    const autoNextEnabled = defaultStorage.getBoolean("auto_next_chapter_enabled") ?? true;
    console.log('Auto next chapter setting:', autoNextEnabled);

    if (!autoNextEnabled) {
      console.log('Auto next chapter is disabled, not moving to next chapter');
      return;
    }

    console.log('Auto next chapter triggered in PlaybackService');

    // 현재 장 정보 가져오기
    const BOOK = defaultStorage.getNumber("bible_book_connec") ?? 1;
    const JANG = defaultStorage.getNumber("bible_jang_connec") ?? 1;

    // 다음 장 계산
    let nextBook = BOOK;
    let nextJang = JANG + 1;

    // 현재 책의 마지막 장인 경우 다음 책으로 이동
    const totalJang = BibleStep[BOOK - 1]?.count || 1;
    if (nextJang > totalJang) {
      if (BOOK === 66) {
        // 성경의 마지막 책, 마지막 장인 경우 종료
        console.log('Reached the end of the Bible, not moving to next chapter');
        return;
      } else {
        nextBook = BOOK + 1;
        nextJang = 1;
      }
    }

    console.log(`Moving to next chapter: Book ${nextBook}, Chapter ${nextJang}`);

    // MMKV에 새 장 정보 저장
    defaultStorage.set("bible_book_connec", nextBook);
    defaultStorage.set("bible_jang_connec", nextJang);

    // Redux 스토어 업데이트 - 직접 디스패치
    store.dispatch(
        illdocSelectSlice.actions.changePage({
          book: nextBook,
          jang: nextJang,
        })
    );

    // 오디오 URL 생성
    const bibleAudioList = [
      "Gen", "Exo", "Lev", "Num", "Deu", "Jos", "Jdg", "Rut", "1Sa", "2Sa",
      "1Ki", "2Ki", "1Ch", "2Ch", "Ezr", "Neh", "Est", "Job", "Psa", "Pro",
      "Ecc", "Son", "Isa", "Jer", "Lam", "Eze", "Dan", "Hos", "Joe", "Amo",
      "Oba", "Jon", "Mic", "Nah", "Hab", "Zep", "Hag", "Zec", "Mal", "Mat",
      "Mar", "Luk", "Joh", "Act", "Rom", "1Co", "2Co", "Gal", "Eph", "Phi",
      "Col", "1Th", "2Th", "1Ti", "2Ti", "Tit", "Phm", "Heb", "Jam", "1Pe",
      "2Pe", "1Jo", "2Jo", "3Jo", "Jud", "Rev"
    ];

    const baseUrl = process.env.AUDIO_BASE_URL || 'https://your-audio-url.com/';
    const soundUrl = `${baseUrl}${bibleAudioList[nextBook - 1]}${String(nextJang).padStart(3, "0")}.mp3`;

    // 현재 트랙 리셋 후 새 트랙 추가
    await TrackPlayer.reset();

    // 새 트랙 추가 및 재생
    await TrackPlayer.add([{
      id: "bible",
      url: soundUrl,
      title: `${BibleStep[nextBook - 1]?.name || ''} ${nextJang}장`,
      artist: "성경",
      artwork: require('../assets/img/bibile25.png'),
    }]);

    // 재생 속도 설정
    const soundSpeed = defaultStorage.getNumber("last_audio_speed") ?? 1;
    if (soundSpeed !== 1) {
      await TrackPlayer.setRate(soundSpeed);
    }

    // 재생 시작
    await TrackPlayer.play();
    console.log('Started playback of next chapter');
  } catch (error) {
    console.error('Error moving to next chapter:', error);
  }
};

// 강제 종료 감지 및 처리 함수
const handleForceClose = async () => {
  try {
    console.log('Force close detected, stopping playback completely');

    try {
      await TrackPlayer.pause();
    } catch (pauseError) {
      console.error('Error pausing during force close:', pauseError);
    }

    try {
      await TrackPlayer.reset();
    } catch (resetError) {
      console.error('Error resetting during force close:', resetError);
    }

    try {
      // 서비스 완전 종료 시도
      await TrackPlayer.destroy();
    } catch (destroyError) {
      console.error('Error destroying during force close:', destroyError);
    }

    isServiceDestroyed = true;
    resetServiceState();
  } catch (error) {
    console.error('Error handling force close:', error);
  }
};

// 노드 스타일로 export
module.exports = async function() {
  try {
    // 서비스가 너무 자주 재시작되는 경우 복구
    setupAttempts++;
    if (setupAttempts > MAX_SETUP_ATTEMPTS) {
      console.log(`Too many service restarts (${setupAttempts}), forcing cleanup`);
      try {
        await TrackPlayer.destroy();
      } catch (e) {
        console.log('Error during forced cleanup:', e);
      }
      setupAttempts = 0;
    }

    // 이전 실행에서 파괴된 경우 복구 시도
    if (isServiceDestroyed) {
      console.log('Service was previously destroyed, attempting recovery');
      isServiceDestroyed = false;
      resetServiceState();
    }

    console.log('PlaybackService started - handling background playback');

    // 서비스 시작 시 상태 확인
    try {
      const state = await TrackPlayer.getState();
      console.log('Initial service state:', state);
    } catch (error) {
      console.log('Service not fully initialized yet:', error.message);
    }

    // 앱 상태 변화 감지
    const appStateSubscription = AppState.addEventListener('change', async (nextAppState) => {
      console.log('App state changed from', appState, 'to', nextAppState);

      if (Platform.OS === 'android') {
        // 앱이 백그라운드로 이동할 때
        if (appState === 'active' && (nextAppState === 'background' || nextAppState === 'inactive')) {
          try {
            // 현재 재생 중인지 확인
            const state = await TrackPlayer.getState();
            wasPlayingBeforeBackground = state === State.Playing;
            console.log('App moved to background, playing state:', wasPlayingBeforeBackground);

            // 백그라운드에서 재생 중일 경우 주기적으로 상태 확인
            if (wasPlayingBeforeBackground) {
              resumeAttempts = 0;

              // 기존 타이머 정리
              if (backgroundResumeTimer) {
                clearInterval(backgroundResumeTimer);
                backgroundResumeTimer = null;
              }

              // 백그라운드 상태 확인 타이머 시작
              backgroundResumeTimer = setInterval(async () => {
                try {
                  const currentState = await TrackPlayer.getState();
                  if (currentState === State.Paused && wasPlayingBeforeBackground) {
                    console.log(`Attempt ${resumeAttempts + 1}: Forcing playback to continue in background`);
                    await TrackPlayer.play();
                    resumeAttempts++;
                  }

                  // 일정 시간 후 타이머 정리
                  if (resumeAttempts > 10) {
                    clearInterval(backgroundResumeTimer);
                    backgroundResumeTimer = null;
                    console.log('Stopped background resume attempts after 10 tries');
                  }
                } catch (error) {
                  console.error('Error in background resume timer:', error);
                  // 에러 발생 시 타이머 정리
                  if (backgroundResumeTimer) {
                    clearInterval(backgroundResumeTimer);
                    backgroundResumeTimer = null;
                  }
                }
              }, 500); // 500ms 간격으로 변경 - 시스템 부하 감소
            }
          } catch (error) {
            console.error('Error handling app state change to background:', error);
          }
        }

        // 백그라운드 상태가 반복되는 경우 (강제 종료 감지)
        if (lastAppState === 'background' && nextAppState === 'background') {
          appStateChangeCount++;

          // 2회 연속 발생하면 강제 종료로 간주
          if (appStateChangeCount >= 2) {
            handleForceClose();
          }
        } else {
          appStateChangeCount = 0;
        }

        lastAppState = nextAppState;

        // 앱이 다시 활성화될 때
        if ((appState === 'background' || appState === 'inactive') && nextAppState === 'active') {
          console.log('App moved to foreground');
          // 타이머 정리
          if (backgroundResumeTimer) {
            clearInterval(backgroundResumeTimer);
            backgroundResumeTimer = null;
          }
          // 백그라운드에서 돌아왔을 때 자동 재생 안함
          wasPlayingBeforeBackground = false;
        }

        // 앱이 완전히 비활성화될 때
        if (nextAppState === 'inactive') {
          console.log('App becoming inactive, preparing for possible termination');
          if (backgroundResumeTimer) {
            clearInterval(backgroundResumeTimer);
            backgroundResumeTimer = null;
          }
        }
      }

      appState = nextAppState;
    });

    // 원격 제어 이벤트 처리
    TrackPlayer.addEventListener(Event.RemotePlay, () => {
      console.log('Remote play event');
      TrackPlayer.play().catch(e => console.error('Remote play error:', e));
    });

    TrackPlayer.addEventListener(Event.RemotePause, () => {
      console.log('Remote pause event');
      TrackPlayer.pause().catch(e => console.error('Remote pause error:', e));
    });

    TrackPlayer.addEventListener(Event.RemoteStop, () => {
      console.log('Remote stop event');
      TrackPlayer.pause()
          .then(() => handleForceClose())
          .catch(e => console.error('Remote stop error:', e));
    });

    TrackPlayer.addEventListener(Event.RemoteSeek, (event) => {
      console.log('Remote seek event:', event);
      TrackPlayer.seekTo(event.position).catch(e => console.error('Remote seek error:', e));
    });

    TrackPlayer.addEventListener(Event.RemoteNext, () => {
      console.log('Remote next track event');
      TrackPlayer.skipToNext().catch(e => console.error('Remote next error:', e));
    });

    TrackPlayer.addEventListener(Event.RemotePrevious, () => {
      console.log('Remote previous track event');
      TrackPlayer.skipToPrevious().catch(e => console.error('Remote previous error:', e));
    });

    // 안드로이드에서만 백그라운드 오디오 처리
    if (Platform.OS === 'android') {
      // 앱이 백그라운드로 이동했을 때 오디오 포커스 처리
      TrackPlayer.addEventListener(Event.RemoteDuck, async ({ permanent, paused }) => {
        console.log('Android audio focus changed, permanent:', permanent, 'paused:', paused);

        // 영구적 중단 감지 시 강제 종료 처리
        if (permanent) {
          handleForceClose();
          return;
        }

        // 일시적인 오디오 포커스 손실에서 백그라운드 재생 유지
        if (!permanent && appState !== 'active' && wasPlayingBeforeBackground) {
          try {
            console.log('Audio focus changed - attempting to resume playback');
            await TrackPlayer.play();
          } catch (error) {
            console.error('Error resuming playback after audio focus change:', error);
          }
        }
      });

      // 재생 상태 변경 이벤트 처리 (안드로이드 전용)
      TrackPlayer.addEventListener(Event.PlaybackState, async (event) => {
        console.log('Android playback state changed:', event.state);

        try {
          // 앱이 백그라운드에서 재생 중이었는데 일시정지된 경우
          if (appState !== 'active' && wasPlayingBeforeBackground) {
            const state = await TrackPlayer.getState();
            if (state === State.Paused) {
              console.log('Detected pause in background - attempting to resume');
              await TrackPlayer.play();
            }
          }
        } catch (error) {
          console.error('Error in PlaybackState handler:', error);
        }
      });
    }

    // 기타 이벤트 핸들러
    TrackPlayer.addEventListener(Event.PlaybackTrackChanged, (event) => {
      console.log('Track changed:', event);
    });

    TrackPlayer.addEventListener(Event.PlaybackQueueEnded, (event) => {
      console.log('Queue ended:', event);
      // 재생 종료 시 리소스 정리
      // TrackPlayer.pause().catch(e => console.error('Error pausing after queue end:', e));
      moveToNextChapter();
    });

    TrackPlayer.addEventListener(Event.PlaybackError, (event) => {
      console.error('Playback error:', event);
      // 에러 발생 시 리소스 정리
      handleForceClose();
    });

    return () => {
      // 서비스 종료 시 리소스 정리
      console.log('PlaybackService is being destroyed');
      if (backgroundResumeTimer) {
        clearInterval(backgroundResumeTimer);
        backgroundResumeTimer = null;
      }

      // 구독 해제
      appStateSubscription.remove();
    };
  } catch (error) {
    console.error('Error in PlaybackService initialization:', error);
  }
};