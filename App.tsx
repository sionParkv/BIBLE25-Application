import React, { useEffect } from 'react';
import { FrameProvider } from './src/provider/baseFrame/FrameProvider';
import { Navigator } from './src/components/navigator';
import ReduxProvider from './src/provider/redux/ReduxProvider';
import { MessageParams, requestUserPermission } from './src/utils/firebase';
import Toast from 'react-native-toast-message';

import messaging, {
  FirebaseMessagingTypes
} from '@react-native-firebase/messaging';
import { DisplayNotifee, SetBadgeNotifee } from './src/utils/notifee';
import { defaultStorage } from './src/utils/mmkv';
import { LogBox } from 'react-native';
import { color } from './src/utils';
import TrackPlayer from 'react-native-track-player';

// FbBackgrdMsgHandler();

function App(): JSX.Element {
  useEffect(() => {
    const bibleNames = ['nkrv'];

    const fontStyle = {
      name: 'S-CoreDream-6Bold',
      fontName: 'S-CoreDream-6Bold',
      size: 16,
      backgroundColor: 'white',
      fontColor: 'black',
      julColor: color.bible
    };

    const pushSetting = true;
    const mmkvKey = ['bibleNames', 'fontStyle', 'pushSetting'];

    const mmkvValue = [bibleNames, fontStyle, pushSetting];

    const machingKey = defaultStorage.getAllKeys();

    mmkvKey.forEach((name, index) => {
      !machingKey.includes(name) &&
        defaultStorage.set(name, JSON.stringify(mmkvValue[index]));
    });

    requestUserPermission();

    const unsubscribe = messaging().onMessage(async (remoteMessage) => {
      DisplayNotifee(MessageParams(remoteMessage));
      await SetBadgeNotifee();
    });
    TrackPlayer.setupPlayer();
    return unsubscribe;
  }, []);

  return (
    <>
      <FrameProvider>
        <ReduxProvider>
          <Navigator />
        </ReduxProvider>
      </FrameProvider>
      <Toast />
    </>
  );
}

export default App;
