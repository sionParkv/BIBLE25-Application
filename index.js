/**
 * @format
 */

import { AppRegistry, Platform } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import TrackPlayer from 'react-native-track-player';
import App from './App';
import appName from './app.json';
import { PlaybackService } from './src/services';
import { FbBackgrdMsgHandler } from './src/utils/firebase';

import notifee from '@notifee/react-native';
import { firebase } from '@react-native-firebase/messaging';

// 앱 시작 시 TrackPlayer 서비스 초기화 시도
const setupTrackPlayer = async () => {
  if (Platform.OS === 'android') {
    try {
      // TrackPlayer 서비스 정리 시도 (3.2.0 버전 호환성)
      try {
        // 새 TrackPlayer 설정 전 기존 트랙 리셋
        await TrackPlayer.reset();
        console.log('이전 트랙 리셋 성공');
      } catch (e) {
        console.log('트랙 리셋 불필요 또는 실패:', e.message);
      }
    } catch (error) {
      console.error('앱 초기화 중 오류:', error);
    }
  }
};

// 앱 시작 시 초기화 시도
setupTrackPlayer();

// App 컴포넌트를 SafeAreaProvider로 감싸기
function HeadlessCheck({ isHeadless }) {
  if (isHeadless) {
    return null;
  }

  return (
      <SafeAreaProvider>
        <App />
      </SafeAreaProvider>
  );
}

// 백그라운드 메시지 핸들러 등록
firebase.messaging().setBackgroundMessageHandler(async (remoteMessage) => {
  FbBackgrdMsgHandler();
});

// Notifee 백그라운드 이벤트 핸들러
notifee.onBackgroundEvent(async (message) => {
  const { detail, headless, type } = message;
  // DisplayNotifee(MessageParams(detail))
  return true;
});

// 컴포넌트 등록
AppRegistry.registerComponent(appName[Platform.OS].name, () => HeadlessCheck);

// 헤드리스 태스크 등록
AppRegistry.registerHeadlessTask(
    appName[Platform.OS].name,
    async () => await FbBackgrdMsgHandler()
);

// TrackPlayer 서비스 등록 - 마지막에 실행
TrackPlayer.registerPlaybackService(() => require('./src/services/PlaybackService'));