import messaging, { FirebaseMessagingTypes } from '@react-native-firebase/messaging';

import { DisplayNotifee, SetBadgeNotifee } from './notifee';
import { Alert, Platform } from 'react-native';
import { PERMISSIONS, RESULTS, check, request } from 'react-native-permissions';

const MessageParams = (remoteMessage: FirebaseMessagingTypes.RemoteMessage) => {
  const { notification } = remoteMessage;

  const params = Object.assign({
    title: notification?.title ?? '',
    body: notification?.body ?? '',
  });

  return params;
};

export async function requestUserPermission() {
  const androidReqPermission = async () => {
    const platformPermissions = PERMISSIONS.ANDROID.POST_NOTIFICATIONS;

    try {
      await request(platformPermissions);
    } catch (err) {
      Alert.alert('permission err');
      console.warn(err);
    }
  };

  const iosRequestPermission = async () => {
    const authorizationStatus = await messaging().requestPermission();

    try {
      if (authorizationStatus === messaging.AuthorizationStatus.AUTHORIZED) {
        console.log('User has notification permissions enabled.');
      } else if (authorizationStatus === messaging.AuthorizationStatus.PROVISIONAL) {
        console.log('User has provisional notification permissions.');
      } else {
        console.log('User has notification permissions disabled');
      }
    } catch (error) {
      Alert.alert('permission err');
    }
  };

  if (Platform.OS !== 'ios' && Platform.OS !== 'android') return;
  else if (Platform.OS === 'android') {
    androidReqPermission();
  } else if (Platform.OS === 'ios') {
    iosRequestPermission();
  }
}

export const FbGetFcmToken = async () => {
  const fcmToken = await messaging().getToken();
  return fcmToken;
};

export const FbBackgrdMsgHandler = () => {
  messaging().setBackgroundMessageHandler(async (remoteMessage) => {
    DisplayNotifee(MessageParams(remoteMessage));
    SetBadgeNotifee();
  });
};

export const FbDeviceHandler = messaging().onMessage(async (remoteMessage) => {
  DisplayNotifee(MessageParams(remoteMessage));
  SetBadgeNotifee();
});

export const iosHeadlessCheck = async () => {
  const result = await messaging().getIsHeadless();

  return result;
};
