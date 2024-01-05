import React, { useEffect } from 'react';
import CodePush, { CodePushOptions } from 'react-native-code-push';
import { MessageParams, requestUserPermission } from './src/utils/firebase';
import { DisplayNotifee, SetBadgeNotifee } from './src/utils/notifee';

import messaging from '@react-native-firebase/messaging';
import { NavigationContainer } from '@react-navigation/native';
import codePush from 'react-native-code-push';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import Toast from 'react-native-toast-message';
import TrackPlayer from 'react-native-track-player';
import { AppNavigator } from './src/components/navigator';
import { FrameProvider } from './src/provider/baseFrame/FrameProvider';
import ReduxProvider from './src/provider/redux/ReduxProvider';
import { color } from './src/utils';
import { defaultStorage } from './src/utils/mmkv';
import { AppCodePushUpdateScreen } from './src/[CODEPUSH]/AppCodePushUpdateScreen';
import CustomStatusBar from './src/[CODEPUSH]/CustomStatusBar';
import useCodePush from './src/[CODEPUSH]/useCodePush';

const codePushOptions: CodePushOptions = {
  installMode: CodePush.InstallMode.IMMEDIATE,
  checkFrequency: CodePush.CheckFrequency.MANUAL,
  mandatoryInstallMode: CodePush.InstallMode.ON_NEXT_RESTART
};

function App(): JSX.Element {
  const { isUpdating, syncProgress, codePushAppVersion } = useCodePush();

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
    const mmkvKey = [
      'bibleNames',
      'fontStyle',
      'pushSetting',
      'illDocFontStyle'
    ];

    const mmkvValue = [bibleNames, fontStyle, pushSetting, fontStyle];

    const machingKey = defaultStorage.getAllKeys();

    mmkvKey.forEach((name, index) => {
      !machingKey.includes(name) &&
        defaultStorage.set(name, JSON.stringify(mmkvValue[index]));
    });

    defaultStorage.set('appActive', JSON.stringify(true));

    requestUserPermission();
    TrackPlayer.setupPlayer();

    const unsubscribe = messaging().onMessage(async (remoteMessage) => {
      const { title, body } = remoteMessage?.notification ?? {};
      await DisplayNotifee(MessageParams(remoteMessage));
      await SetBadgeNotifee();
      console.log(title, body, 'onMessage');
    });
    messaging()
      .getInitialNotification()
      .then((res) => console.log(res));

    return unsubscribe;
  }, []);

  return (
    <>
      <CustomStatusBar barStyle="dark-content" backgroundColor={color.bible} />
      {isUpdating ? (
        <AppCodePushUpdateScreen
          appVersion={codePushAppVersion}
          syncProgress={syncProgress}
        />
      ) : (
        <GestureHandlerRootView style={{ flex: 1 }}>
          <NavigationContainer>
            <FrameProvider>
              <ReduxProvider>
                <AppNavigator />
              </ReduxProvider>
            </FrameProvider>
            <Toast />
          </NavigationContainer>
        </GestureHandlerRootView>
      )}
    </>
  );
}

export default codePush(codePushOptions)(App);
