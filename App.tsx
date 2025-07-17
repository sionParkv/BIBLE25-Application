import notifee, { EventType } from "@notifee/react-native";
import messaging from "@react-native-firebase/messaging";
import { NavigationContainer } from "@react-navigation/native";
import React, { useCallback, useEffect, useState } from "react";
import {
  AppState,
  BackHandler,
  DeviceEventEmitter,
  InteractionManager,
  Linking,
  NativeModules,
  Platform,
  Alert,
} from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import Toast from "react-native-toast-message";
import TrackPlayer, {
  AppKilledPlaybackBehavior,
  Capability,
} from "react-native-track-player";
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
import {
  InterstitialAd,
  AdEventType,
  MobileAds,
} from "react-native-google-mobile-ads";

const adUnitId = "ca-app-pub-1162719494234001/2683008272";
const interstitial = InterstitialAd.createForAdRequest(adUnitId);
const RNAdPopcornRewardModule = NativeModules.RNAdPopcornRewardModule;

// 안드로이드 광고 ID 설정 화면으로 이동하는 함수
const openAdvertisingIdSettings = () => {
  if (Platform.OS === 'android') {
    // 안드로이드 설정 > Google > 광고 화면으로 이동
    Linking.openURL('android.settings.PRIVACY_SETTINGS')
        .catch(() => {
          // Google 설정으로 이동 (대안 1)
          Linking.openURL('android.settings.APPLICATION_DETAILS_SETTINGS');
        });
  }
};

// 광고 ID 알림 창을 표시하는 함수
const showAdvertisingIdAlert = () => {
  Alert.alert(
      "휴대폰 설정에서 '광고' 검색 후 들어가셔서 '새 광고 ID 받기' 후 이용 바랍니다",
      [
        {
          text: "확인",
          onPress: () => {
            // 안드로이드에서만 설정 화면으로 이동
            if (Platform.OS === 'android') {
              openAdvertisingIdSettings();
            }
          }
        }
      ]
  );
};

function App(): JSX.Element {
  const { isUpdating, syncProgress, codePushAppVersion } = useCodePush();
  const [point, setPoint] = useState(null);
  const [user, setUser] = useState([]);
  const [playerInitialized, setPlayerInitialized] = useState(false);

  useEffect(() => {
    if (Platform.OS === "android") {
      const backHandler = BackHandler.addEventListener(
          "hardwareBackPress",
          () => {
            // 메인 화면에서 뒤로가기 (앱 종료) 시 오디오 정리
            if (!RootNavigation.navigationRef.current?.canGoBack()) {
              TrackPlayer.pause()
                  .then(() => TrackPlayer.reset())
                  .catch((e) =>
                      console.log("앱 종료 시 TrackPlayer 정리 오류:", e)
                  );
            }
            // 기본 뒤로가기 동작은 계속 진행
            return false;
          }
      );

      return () => backHandler.remove();
    }
  }, []);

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

        // adid가 null이거나 빈 문자열인 경우 알림창 표시 후 설정 화면으로 이동
        if (adid.id === null || adid.id === "" || adid.id === "00000000-0000-0000-0000-000000000000") {
          console.log("광고 ID가 없습니다. 알림창을 표시합니다.");
          showAdvertisingIdAlert();
          return;
        }

        const response = await axios.get(
            `https://bible25backend.givemeprice.co.kr/login/finduser`,
            { params: { adid: adid.id } }
        );

        console.log(response.data);

        if (response.data && response.data.userId) {
          const response1 = await axios.get(
              `https://bible25backend.givemeprice.co.kr/point`,
              {
                params: {
                  userId: response.data.userId,
                  type: "all",
                  period: "all",
                },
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
    const unsubscribe = interstitial.addAdEventListener(
        AdEventType.LOADED,
        () => {
          console.log("Ad preloaded and ready to show");
        }
    );

    // 미리 로드 시작
    interstitial.load();

    return unsubscribe;
  }, []);

  useEffect(() => {
    const task = InteractionManager.runAfterInteractions(() => {
      MobileAds()
          .initialize()
          .then(() => {
            console.log("Mobile Ads initialized successfully");
          })
          .catch((error) => {
            console.error("Mobile Ads initialization failed:", error);
          });
    });

    return () => {
      task.cancel();
    };
  }, []);

  useEffect(() => {
    // SDK 초기화
    if (point?.userId) {
      if (Platform.OS === "android") {
        NativeModules.GreenpModule.initialized(
            "E2AUb4tZJ6",
            point?.userId || "",
            (result: boolean, message: string) => {
              if (result) {
                console.log("Greenp 초기화 성공");
              } else {
                console.log("Greenp 초기화 실패:", message);
              }
            }
        );
      }
    }
  }, [point?.userId]);

  // TrackPlayer 초기화 - 안정적인 설정을 위한 로직 개선
  useEffect(() => {
    let isMounted = true;

    // 앱 시작 시 강제 종료 여부 확인
    const checkForcedClose = async () => {
      try {
        const wasForcedClosed = await defaultStorage.getBoolean(
            "app_was_force_closed"
        );

        if (wasForcedClosed) {
          console.log("앱이 강제 종료된 후 재시작됨, 복구 진행 중");
          try {
            await TrackPlayer.reset();
            console.log("강제 종료 후 TrackPlayer 트랙 리셋 완료");
          } catch (e) {
            console.log("TrackPlayer 트랙 리셋 실패:", e.message);
          }
        }

        // 상태 초기화
        defaultStorage.set("app_was_force_closed", false);
      } catch (error) {
        console.log("강제 종료 체크 오류:", error);
      }
    };

    checkForcedClose();

    // 네이티브 이벤트 리스너 설정
    const resetSubscription = DeviceEventEmitter.addListener(
        "TrackPlayerReset",
        async () => {
          console.log("네이티브에서 TrackPlayer 리셋 요청 받음");
          if (isMounted) {
            try {
              await TrackPlayer.reset();
              console.log("네이티브 요청으로 트랙 리셋 완료");
            } catch (error) {
              console.log("네이티브 요청으로 트랙 리셋 중 오류:", error);
            }
          }
        }
    );

    // 앱 종료 이벤트 리스너
    const destroySubscription = DeviceEventEmitter.addListener(
        "AppDestroyed",
        async () => {
          console.log("네이티브에서 앱 종료 이벤트 받음");
          if (isMounted) {
            try {
              await TrackPlayer.pause();
              await TrackPlayer.reset();
              console.log("앱 종료 전 오디오 정리 완료");
            } catch (error) {
              console.log("앱 종료 이벤트 처리 중 오류:", error);
            }
          }
        }
    );

    const setupTrackPlayer = async () => {
      try {
        // 1초 지연 후 설정 시도 (안정성 향상)
        setTimeout(async () => {
          if (!isMounted) return;

          try {
            // 기존 서비스 확인 및 리셋
            let needsSetup = true;
            try {
              const state = await TrackPlayer.getState();
              console.log("기존 TrackPlayer 상태 확인:", state);
              // await TrackPlayer.reset();
              // console.log('기존 트랙 리셋 완료');
              needsSetup = false;
            } catch (e) {
              console.log("TrackPlayer 서비스 초기화 필요:", e.message);
              needsSetup = true;
            }

            // 필요한 경우 새로 설정
            if (needsSetup) {
              try {
                await TrackPlayer.setupPlayer({
                  androidPlaybackOptions: {
                    maxCacheSize: 5 * 1024 * 1024, // 5MB 캐시
                    maxBuffer: 20000, // 20초 버퍼
                  },
                });
                console.log("새 TrackPlayer 서비스 설정 완료");
              } catch (setupError) {
                if (
                    setupError.code ===
                    "android_cannot_setup_player_in_background"
                ) {
                  console.log(
                      "백그라운드에서 설정 불가, 앱이 포그라운드로 돌아오면 재시도 예정"
                  );
                  return;
                }
                throw setupError;
              }
            }

            // 옵션 설정
            await TrackPlayer.updateOptions({
              capabilities: [
                Capability.Play,
                Capability.Pause,
                Capability.Stop,
                Capability.SeekTo,
              ],
              compactCapabilities: [Capability.Play, Capability.Pause],
              notificationCapabilities: [
                Capability.Play,
                Capability.Pause,
                Capability.Stop,
              ],
              android: {
                appKilledPlaybackBehavior:
                AppKilledPlaybackBehavior.StopPlaybackAndRemoveNotification,
                alwaysPauseOnInterruption: true,
                stoppingAppPausesPlayback: true,
              },
              notification: {
                channel: {
                  id: "bible-audio",
                  name: "성경 오디오",
                },
                color: color.bible,
              },
            });

            if (isMounted) {
              setPlayerInitialized(true);
            }

            console.log("TrackPlayer 초기화 완료");
          } catch (error) {
            console.error("TrackPlayer 설정 오류:", error);
          }
        }, 1000);
      } catch (error) {
        console.error("TrackPlayer 초기화 과정 오류:", error);
      }
    };

    // 초기화 시작
    setupTrackPlayer();

    // 앱 상태 변화 감지 - 백그라운드에서 돌아왔을 때 재확인
    const appStateSubscription = AppState.addEventListener(
        "change",
        (nextAppState) => {
          if (nextAppState === "active" && !playerInitialized) {
            console.log("앱이 활성화되었고 플레이어가 초기화되지 않음, 재시도");
            setupTrackPlayer();
          } else if (nextAppState === "background") {
            // 앱이 백그라운드로 갈 때 플래그 설정
            defaultStorage.set("app_was_force_closed", true);
          } else if (nextAppState === "active") {
            // 정상적으로 포그라운드로 돌아왔을 때 플래그 해제
            defaultStorage.set("app_was_force_closed", false);
          }
        }
    );

    // 클린업
    return () => {
      isMounted = false;
      resetSubscription.remove();
      destroySubscription.remove();
      appStateSubscription.remove();

      // 앱 종료 시 TrackPlayer 리소스 정리
      if (playerInitialized) {
        TrackPlayer.pause()
            .then(() => TrackPlayer.reset())
            .catch((e) => console.log("TrackPlayer 정리 중 오류:", e));
      }
    };
  }, []);

  useEffect(() => {
    const unsubscribe = interstitial.addAdEventListener(
        AdEventType.LOADED,
        () => {
          console.log("Ad preloaded and ready to show");
        }
    );

    // 미리 로드 시작
    interstitial.load();

    return unsubscribe;
  }, []);

  useEffect(() => {
    const task = InteractionManager.runAfterInteractions(() => {
      MobileAds()
          .initialize()
          .then(() => {
            console.log("Mobile Ads initialized successfully");
          })
          .catch((error) => {
            console.error("Mobile Ads initialization failed:", error);
          });
    });

    return () => {
      task.cancel();
    };
  }, []);

  const moveUrl = useCallback((url: string) => {
    setTimeout(() => {
      Linking.openURL(`${url}`);
    }, 1000);
  }, []);

  const localMoveUrl = useCallback((localUrl: any) => {
    const parseLocalUrl = JSON.parse(localUrl);
    const screen = parseLocalUrl.screen;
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

export default App;