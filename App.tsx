import notifee, { EventType } from "@notifee/react-native";
import messaging from "@react-native-firebase/messaging";
import { NavigationContainer } from "@react-navigation/native";
import React, {useCallback, useEffect, useState} from "react";
import {Alert, InteractionManager, Linking, NativeModules, Platform} from "react-native";
import {
  default as CodePush,
  default as codePush,
  CodePushOptions,
} from "react-native-code-push";
import DeviceInfo from "react-native-device-info";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import Toast from "react-native-toast-message";
import TrackPlayer from "react-native-track-player";
import * as RootNavigation from "./RootNavigation";
import { AppCodePushUpdateScreen } from "./src/[CODEPUSH]/AppCodePushUpdateScreen";
import CustomStatusBar from "./src/[CODEPUSH]/CustomStatusBar";
import useCodePush from "./src/[CODEPUSH]/useCodePush";
import { AppNavigator } from "./src/components/navigator";
import { FrameProvider } from "./src/provider/baseFrame/FrameProvider";
import ReduxProvider from "./src/provider/redux/ReduxProvider";
import { color } from "./src/utils";
import { requestUserPermission } from "./src/utils/firebase";
import { defaultStorage } from "./src/utils/mmkv";
import ReactNativeIdfaAaid from "@sparkfabrik/react-native-idfa-aaid";
import axios from "axios";
import {InterstitialAd, AdEventType, MobileAds} from 'react-native-google-mobile-ads';

const adUnitId = 'ca-app-pub-1162719494234001/2683008272';
const interstitial = InterstitialAd.createForAdRequest(adUnitId);

const codePushOptions: CodePushOptions = {
  installMode: CodePush.InstallMode.IMMEDIATE,
  checkFrequency: CodePush.CheckFrequency.MANUAL,
  mandatoryInstallMode: CodePush.InstallMode.ON_NEXT_RESTART,
};

function App(): JSX.Element {
  const { isUpdating, syncProgress, codePushAppVersion } = useCodePush();
  const [point, setPoint] = useState(null);
  const [user, setUser] = useState([]);
  useEffect(() => {
    const fetchData = async () => {
      try {
        let adid = { id: "", isAdTrackingLimited: false };

        if (Platform.OS === "android") {
          adid = await ReactNativeIdfaAaid.getAdvertisingInfo();
        } else if (Platform.OS === "ios") {
          const { IDFAModule } = NativeModules;
          try {
            const idfa = await IDFAModule.getIDFA();
            adid.id = idfa;
          } catch (error) {
            adid = await ReactNativeIdfaAaid.getAdvertisingInfo();
          }
        }



        const response = await axios.get(
            `https://bible25backend.givemeprice.co.kr/login/finduser`,
            { params: { adid: adid.id } }
        );

        console.log(response.data);

        if (response.data && response.data.userId) {
          const response1 = await axios.get(
              `https://bible25backend.givemeprice.co.kr/point`,
              { params: {
                  userId: response.data.userId,
                  type: 'all',
                  period: 'all'
                }
              }
          );


          setPoint(response.data);
          setUser(response1.data.list || []);


        }
      } catch (error) {
        console.error("Error fetching data:", error);
        if (axios.isAxiosError(error)) {
          console.error("Request details:", error.config);
          console.error("Response details:", error.response?.data);
        }
      }
    };

    fetchData();
  }, []);
  useEffect(() => {
    const unsubscribe = interstitial.addAdEventListener(AdEventType.LOADED, () => {
      console.log('Ad preloaded and ready to show');
    });

    // 미리 로드 시작
    interstitial.load();

    return unsubscribe;
  }, []);
  useEffect(() => {
    const task = InteractionManager.runAfterInteractions(() => {
      MobileAds()
          .initialize()
          .then(() => {
            console.log('Mobile Ads initialized successfully');

          })
          .catch(error => {
            console.error('Mobile Ads initialization failed:', error);

          });
    });

    return () => {
      task.cancel();

    };
  }, []);
  useEffect(() => {
    // SDK 초기화
    if(point?.userId) {
      if (Platform.OS === 'android') {
        NativeModules.GreenpModule.initialized('E2AUb4tZJ6', point?.userId || '', (result: boolean, message: string) => {
          if (result) {
            console.log('Greenp 초기화 성공');
          } else {
            console.log('Greenp 초기화 실패:', message);
          }
        });
      }
    }

    },[point?.userId]);

  const redirectToPlayStore = useCallback(() => {
    const playStoreUrl =
      "https://play.google.com/store/apps/details?id=com.clsk.media";
    Linking.openURL(playStoreUrl).catch(() =>
      Alert.alert("오류", "Play 스토어를 열 수 없습니다.")
    );
  }, []);

  const checkForUpdate = useCallback(async () => {
    if (Platform.OS !== "android") {
      return; // iOS에서는 업데이트 확인 로직을 실행하지 않음
    }

    try {
      const currentVersion = DeviceInfo.getVersion(); // 기기 앱 버전
      const latestVersion = "5.1.8"; // 플레이 스토어 앱 버전

      if (currentVersion !== latestVersion) {
        Alert.alert(
          "업데이트 필요",
          "새로운 업데이트가 있습니다. 최신 버전으로 업데이트해주세요.",
          [{ text: "업데이트", onPress: redirectToPlayStore }]
        );
      }
    } catch (error) {
      console.error("업데이트 확인 중 오류 발생:", error);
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
    const bibleNames = ["nkrv"];

    const fontStyle = {
      name: "NotoSansCJKkr-Bold",
      fontName: "NotoSansCJKkr-Bold",
      size: 20,
      backgroundColor: "white",
      fontColor: "black",
      julColor: color.bible,
    };

    const settingFontStyle = {
      size: 22,
    };

    const pushSetting = true;
    const mmkvKey = [
      "bibleNames",
      "fontStyle",
      "pushSetting",
      "illDocFontStyle",
      "settingFontStyle",
    ];

    const mmkvValue = [
      bibleNames,
      fontStyle,
      pushSetting,
      fontStyle,
      settingFontStyle,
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

    if (Platform.OS === "ios") {
      iosRemoteMessage();
    }

    if (Platform.OS === "android") {
      androidRemoteMessage();
      checkForUpdate();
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
