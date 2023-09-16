import messaging, {
  FirebaseMessagingTypes
} from '@react-native-firebase/messaging';

import { DisplayNotifee, SetBadgeNotifee } from './notifee';
import { Alert, PermissionsAndroid, Platform } from 'react-native';
import { PERMISSIONS, check, request } from 'react-native-permissions';
import { baseAxios } from '../api';
import { api } from '../api/define';
import Geolocation from 'react-native-geolocation-service';
import { defaultStorage } from './mmkv';
import notifee, { AndroidImportance, EventType } from '@notifee/react-native';

export const MessageParams = (
  remoteMessage: FirebaseMessagingTypes.RemoteMessage
) => {
  const { notification } = remoteMessage;

  const params = Object.assign({
    title: notification?.title ?? '',
    body: notification?.body ?? ''
  });
  console.log(params)
  return params;
};

export async function requestUserLocation() {
  const granted = await PermissionsAndroid.request(
    PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
    {
      title: 'Location Permission',
      message: 'show my location need Location permission',
      buttonNeutral: 'Ask Me Later',
      buttonNegative: 'Cancel',
      buttonPositive: 'OK'
    }
  );

  const token = await FbGetFcmToken();

  if (granted === PermissionsAndroid.RESULTS.GRANTED) {
    Geolocation.getCurrentPosition(
      (position) => {
        baseAxios.post(api.POST_APP_PUSH_FCM_TOKEN, {
          deviceId: token,
          pushyn: 1,
          lat: position.coords.latitude.toString(),
          lon: position.coords.longitude.toString()
        });

        defaultStorage.set(
          'latlon',
          position.coords.latitude.toString() +
          '|' +
          position.coords.longitude.toString()
        );
      },
      (error) => {
        console.log(error.code, error.message);
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 }
    );
  } else {
    console.log('Location permission denied');
  }
}

export async function requestUserOnlyLocation() {
  const token = await FbGetFcmToken();
  let granted;
  if (Platform.OS === 'ios') {
    granted = await Geolocation.requestAuthorization('whenInUse');
  } else {
    granted = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
      {
        title: 'Location Permission',
        message: 'show my location need Location permission',
        buttonNeutral: 'Ask Me Later',
        buttonNegative: 'Cancel',
        buttonPositive: 'OK'
      }
    );
  }

  // if (granted === PermissionsAndroid.RESULTS.GRANTED) {
  Geolocation.getCurrentPosition(
    (position) => {
      baseAxios.post(api.POST_APP_PUSH_FCM_TOKEN, {
        deviceId: token,
        pushyn: 1,
        lat: position.coords.latitude.toString(),
        lon: position.coords.longitude.toString()
      });

      console.log(
        position.coords.latitude.toString(),
        position.coords.longitude.toString()
      );

      defaultStorage.set(
        'latlon',
        position.coords.latitude.toString() +
        '|' +
        position.coords.longitude.toString()
      );
    },
    (error) => {
      console.log(error.code, error.message);
    },
    { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 }
  );
  // } else {
  //   console.log('Location permission denied');
  // }
}

export async function requestUserPermission() {
  const androidReqPermission = async () => {
    const platformPermissions = PERMISSIONS.ANDROID.POST_NOTIFICATIONS;
    const result = await check(PERMISSIONS.ANDROID.POST_NOTIFICATIONS);
    await messaging().registerDeviceForRemoteMessages();
    const token = await FbGetFcmToken();

    try {
      baseAxios.post(api.POST_APP_PUSH_FCM_TOKEN, {
        deviceId: token,
        pushyn: 1
      });

      if (result === 'denied') await request(platformPermissions);
      // // result === 'denied' &&
      // request(platformPermissions)
      //   .then(() => {

      //   })
      //   .catch(() => {
      //     console.log('거부');
      //   });
    } catch (err) {
      Alert.alert('permission err');
      console.warn(err);
    }
  };

  const iosRequestPermission = async () => {
    const authorizationStatus = await messaging().requestPermission();
    await messaging().registerDeviceForRemoteMessages();

    const enabled =
      authorizationStatus === messaging.AuthorizationStatus.AUTHORIZED ||
      authorizationStatus === messaging.AuthorizationStatus.PROVISIONAL;

    if (enabled) {
      await messaging()
        .getToken()
        .then(fcmToken => {
          console.log(fcmToken);
          baseAxios.post(api.POST_APP_PUSH_FCM_TOKEN, {
            deviceId: fcmToken,
            pushyn: 1
          });
        })
        .catch(e => console.log('error: ', e));
    } else {
      console.log('User has notification permissions disabled');
    }
  }

  if (Platform.OS !== 'ios' && Platform.OS !== 'android') return;
  else if (Platform.OS === 'android') {
    await androidReqPermission();

  } else if (Platform.OS === 'ios') {
    await iosRequestPermission();
  }

  return await requestUserOnlyLocation();
}

export const FbGetFcmToken = async () => {
  const fcmToken = await messaging().getToken();
  return fcmToken;
};

/**
 * @description background message handler
 */
export const FbBackgrdMsgHandler = () => {
  return messaging().setBackgroundMessageHandler(async (remoteMessage) => {
    console.log(remoteMessage)
    await DisplayNotifee(MessageParams(remoteMessage));
    await SetBadgeNotifee();
  });
};
/**
 * @description message handler
 */
export const FbDeviceHandler = messaging().onMessage(async (remoteMessage) => {
  /* await */ DisplayNotifee(MessageParams(remoteMessage));
  await SetBadgeNotifee();
});

export const iosHeadlessCheck = async () => {
  const result = await messaging().getIsHeadless();

  return result;
};
