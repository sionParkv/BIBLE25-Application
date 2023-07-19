import React, { useCallback, useEffect } from 'react';
import { FrameProvider } from './src/provider/baseFrame/FrameProvider';
import { AppNavigator } from './src/components/navigator';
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
import { NavigationContainer } from '@react-navigation/native';
import { SetupService } from './src/services';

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
    TrackPlayer.setupPlayer();

    const unsubscribe = messaging().onMessage(async (remoteMessage) => {
      DisplayNotifee(MessageParams(remoteMessage));
      await SetBadgeNotifee();
    });
    return unsubscribe;
  }, []);

  const onNavigatorReady = useCallback(() => {
    // socket.on('connect', () => {
    //   //  console.log(socket.id);
    // });
  }, []);

  return (
    <>
      <NavigationContainer onReady={onNavigatorReady}>
        <FrameProvider>
          <ReduxProvider>
            <AppNavigator />
          </ReduxProvider>
        </FrameProvider>
        <Toast />
      </NavigationContainer>
    </>
  );
}

export default App;
