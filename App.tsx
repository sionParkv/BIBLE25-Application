import notifee, { EventType } from '@notifee/react-native';
import messaging from '@react-native-firebase/messaging';
import { NavigationContainer } from '@react-navigation/native';
import React, { useCallback, useEffect } from 'react';
import { Alert, Linking, Platform } from 'react-native';
import {
  CodePushOptions,
  default as CodePush,
  default as codePush
} from 'react-native-code-push';
import DeviceInfo from 'react-native-device-info';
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

  const redirectToPlayStore = useCallback(() => {
    const playStoreUrl =
      'https://play.google.com/store/apps/details?id=com.clsk.media';
    Linking.openURL(playStoreUrl).catch(() =>
      Alert.alert('오류', 'Play 스토어를 열 수 없습니다.')
    );
  }, []);

  const checkForUpdate = useCallback(async () => {
    try {
      const currentVersion = DeviceInfo.getVersion(); // 현재 앱 버전
      const latestVersion = '5.1.2'; // 서버에서 가져온 최신 버전 (예시)

      if (currentVersion !== latestVersion) {
        Alert.alert(
          '업데이트 필요',
          '새로운 업데이트가 있습니다. 최신 버전으로 업데이트해주세요.',
          [
            { text: '나중에 하기', style: 'cancel' },
            { text: '업데이트', onPress: redirectToPlayStore }
          ]
        );
      }
    } catch (error) {
      console.error('업데이트 확인 중 오류 발생:', error);
    }
  }, [redirectToPlayStore]);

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

    checkForUpdate();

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
