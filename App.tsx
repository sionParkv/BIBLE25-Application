import notifee, { EventType } from '@notifee/react-native';
import messaging from '@react-native-firebase/messaging';
import { NavigationContainer } from '@react-navigation/native';
import React, { useCallback, useEffect } from 'react';
import { Linking, Platform } from 'react-native';
import {
  CodePushOptions,
  default as CodePush,
  default as codePush
} from 'react-native-code-push';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import Toast from 'react-native-toast-message';
import TrackPlayer from 'react-native-track-player';
import * as RootNavigation from './RootNavigation';
import { AppNavigator } from './src/components/navigator';
import { FrameProvider } from './src/provider/baseFrame/FrameProvider';
import ReduxProvider from './src/provider/redux/ReduxProvider';
import { color } from './src/utils';
import { requestUserPermission } from './src/utils/firebase';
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

  const moveUrl = useCallback((url: string) => {
    setTimeout(() => {
      Linking.openURL(`${url}`);
    }, 1000);
  }, []);

  const localMoveUrl = useCallback((localUrl: any) => {
    const parseLocalUrl = JSON.parse(localUrl);
    const screen = parseLocalUrl.screen;
    const { book, jang } = parseLocalUrl.data;
    // setTimeout(() => {
    // 	RootNavigation.navigate(`${screen}`, {
    // 		BOOK: Number(book),
    // 		JANG: Number(jang),
    // 	});
    // }, 2000);
    setTimeout(() => {
      RootNavigation.navigate(`${screen}`);
    }, 2500);
  }, []);

  const iosRemoteMessage = useCallback(async () => {
    const message = (await notifee.getInitialNotification()) as any;

    if (
      message?.notification?.data?.url &&
      !message?.notification?.data?.localUrl
    ) {
      moveUrl(message?.notification?.data?.url);
    }

    if (
      !message?.notification?.data?.url &&
      message?.notification?.data?.localUrl
    ) {
      localMoveUrl(message?.notification?.data?.localUrl);
    }
  }, []);

  const androidRemoteMessage = useCallback(async () => {
    const message = await messaging().getInitialNotification();

    if (message?.data?.url && !message?.data?.localUrl) {
      moveUrl(message?.data?.url);
    }

    if (!message?.data?.url && message?.data?.localUrl) {
      localMoveUrl(message?.data?.localUrl);
    }
  }, []);

  useEffect(() => {
    const bibleNames = ['nkrv'];

    const fontStyle = {
      name: 'NotoSansCJKkr-Bold',
      fontName: 'NotoSansCJKkr-Bold',
      size: 20,
      backgroundColor: 'white',
      fontColor: 'black',
      julColor: color.bible
    };

    const settingFontStyle = {
      size: 22
    };

    const pushSetting = true;
    const mmkvKey = [
      'bibleNames',
      'fontStyle',
      'pushSetting',
      'illDocFontStyle',
      'settingFontStyle'
    ];

    const mmkvValue = [
      bibleNames,
      fontStyle,
      pushSetting,
      fontStyle,
      settingFontStyle
    ];

    const machingKey = defaultStorage.getAllKeys();

    mmkvKey.forEach((name, index) => {
      !machingKey.includes(name) &&
        defaultStorage.set(name, JSON.stringify(mmkvValue[index]));
    });

    requestUserPermission();
    TrackPlayer.setupPlayer();

    const firebaseUnsubscribe = messaging().onMessage(async (remoteMessage) => {
      notifee.onForegroundEvent(
        ({ type, detail }: { type: EventType; detail: any }) => {
          if (type === EventType.PRESS) {
            if (remoteMessage?.data?.url && !remoteMessage?.data?.localUrl) {
              moveUrl(remoteMessage?.data?.url);
            }

            if (!remoteMessage?.data?.url && remoteMessage?.data?.localUrl) {
              localMoveUrl(remoteMessage?.data?.localUrl);
            }
          }
        }
      );
    });

    if (Platform.OS === 'ios') {
      iosRemoteMessage();
    }

    if (Platform.OS === 'android') {
      androidRemoteMessage();
    }

    return firebaseUnsubscribe;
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
          <NavigationContainer ref={RootNavigation.navigationRef}>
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
