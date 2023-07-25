/**
 * @format
 */

import { AppRegistry, Platform } from 'react-native';
import App from './App';
import appName from './app.json';
import { FbBackgrdMsgHandler } from './src/utils/firebase';
import TrackPlayer from 'react-native-track-player';
import { PlaybackService } from './src/services';
import { SafeAreaProvider } from 'react-native-safe-area-context';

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

AppRegistry.registerComponent(appName[Platform.OS].name, () => HeadlessCheck);
AppRegistry.registerHeadlessTask(appName[Platform.OS].name, () =>
  FbBackgrdMsgHandler()
);
TrackPlayer.registerPlaybackService(() => PlaybackService);
