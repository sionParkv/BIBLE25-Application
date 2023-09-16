/**
 * @format
 */

import { Alert, AppRegistry, Platform } from 'react-native';
import App from './App';
import appName from './app.json';
import { FbBackgrdMsgHandler, MessageParams } from './src/utils/firebase';
import TrackPlayer from 'react-native-track-player';
import { PlaybackService } from './src/services';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import notifee, { AndroidImportance, EventType } from '@notifee/react-native';
import { firebase } from '@react-native-firebase/messaging';
import { DisplayNotifee, SetBadgeNotifee } from './src/utils/notifee';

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

// firebase.messaging().setBackgroundMessageHandler(async (remoteMessage) => {
//   console.log('Message handled in the background!', remoteMessage);
//   AppRegistry.registerHeadlessTask(appName[Platform.OS].name, () => {
//     DisplayNotifee(MessageParams(detail))
//   }
//   );
//   console.log('end test :::');
//   // await DisplayNotifee(MessageParams(remoteMessage));
//   // console.log('test handler:::');
//   // return await SetBadgeNotifee();
// });

notifee.onBackgroundEvent(async message => {
  console.log('background', message);
  const { detail, headless, type } = message;
  console.log(detail.notification.title, detail.notification.body, 'background test :::');
  DisplayNotifee(MessageParams(detail))
  return true;
});

AppRegistry.registerComponent(appName[Platform.OS].name, () => HeadlessCheck);
AppRegistry.registerHeadlessTask(appName[Platform.OS].name, () => FbBackgrdMsgHandler());

TrackPlayer.registerPlaybackService(() => PlaybackService);
