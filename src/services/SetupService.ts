import TrackPlayer, {
  AppKilledPlaybackBehavior,
  Capability,
  RepeatMode
} from 'react-native-track-player';
import { AppState } from 'react-native';

const setupPlayer = async (
    options: Parameters<typeof TrackPlayer.setupPlayer>[0]
) => {
  const setup = async () => {
    try {
      // 앱이 활성 상태가 아니면 설정하지 않음
      if (AppState.currentState !== 'active') {
        console.log('App is not active, skipping player setup');
        throw new Error('android_cannot_setup_player_in_background');
      }

      await TrackPlayer.setupPlayer(options);
    } catch (error) {
      return (error as Error & { code?: string }).code;
    }
  };

  while ((await setup()) === 'android_cannot_setup_player_in_background') {
    // 앱이 백그라운드 상태면 더 이상 재시도하지 않음
    if (AppState.currentState !== 'active') {
      console.log('App is in background, stopping setup attempts');
      throw new Error('Cannot setup player in background');
    }

    // A timeout will mostly only execute when the app is in the foreground,
    // and even if we were in the background still, it will reject the promise
    // and we'll try again:
    await new Promise<void>((resolve) => setTimeout(resolve, 1));
  }
};

export const SetupService = async () => {
  // 앱 상태 확인
  if (AppState.currentState !== 'active') {
    console.log('App is not active, skipping SetupService');
    return;
  }

  try {
    await setupPlayer({
      // autoHandleInterruptions를 false로 설정하여 수동 제어
      autoHandleInterruptions: false
    });

    await TrackPlayer.updateOptions({
      android: {
        // 앱 종료 시 재생 중지 및 알림 제거
        appKilledPlaybackBehavior: AppKilledPlaybackBehavior.StopPlaybackAndRemoveNotification,
        // 인터럽션 시 항상 일시정지
        alwaysPauseOnInterruption: true,
      },
      // 알림 설정
      notification: {
        stopWithApp: true, // 앱과 함께 알림도 제거
      },
      capabilities: [
        Capability.Play,
        Capability.Pause,
        Capability.SkipToNext,
        Capability.SkipToPrevious,
        Capability.SeekTo
      ],
      compactCapabilities: [
        Capability.Play,
        Capability.Pause,
        Capability.SkipToNext
      ],
      progressUpdateEventInterval: 2
    });

    // 반복 모드 비활성화
    await TrackPlayer.setRepeatMode(RepeatMode.Off);

    console.log('SetupService completed successfully');
  } catch (error) {
    console.error('SetupService failed:', error);
    throw error;
  }
};