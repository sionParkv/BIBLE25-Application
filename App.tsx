import React, { useCallback, useEffect, useState } from 'react';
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
// FbBackgrdMsgHandler();

function App(): JSX.Element {
  const [trigger, setTrigger] = useState(false);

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
    messaging()
      .getInitialNotification()
      .then((res) => console.log(res));

    messaging().onNotificationOpenedApp((remoteMessage) => {
      if (remoteMessage && remoteMessage.data) {
        /*  const screen = remoteMessage.data.screen; */
        setTrigger(true);
      }
    });

    return unsubscribe;
  }, []);

  return (
    <>
      <NavigationContainer>
        <FrameProvider>
          <ReduxProvider>
            <AppNavigator trigger={trigger} />
          </ReduxProvider>
        </FrameProvider>
        <Toast />
      </NavigationContainer>
    </>
  );
}

export default App;
