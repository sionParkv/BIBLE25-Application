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

firebase.messaging().setBackgroundMessageHandler(async (remoteMessage) => {
  FbBackgrdMsgHandler();
});

notifee.onBackgroundEvent(async (message) => {
  const { detail, headless, type } = message;
  // DisplayNotifee(MessageParams(detail))
  return true;
});

AppRegistry.registerComponent(appName[Platform.OS].name, () => HeadlessCheck);
AppRegistry.registerHeadlessTask(
  appName[Platform.OS].name,
  async () => await FbBackgrdMsgHandler()
);

TrackPlayer.registerPlaybackService(() => PlaybackService);
