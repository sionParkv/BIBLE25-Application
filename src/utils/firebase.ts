import messaging, { FirebaseMessagingTypes } from '@react-native-firebase/messaging';

import { DisplayNotifee, SetBadgeNotifee } from './notifee';

const MessageParams = (remoteMessage: FirebaseMessagingTypes.RemoteMessage) => {
  const { notification } = remoteMessage;

  const params = Object.assign({
    title: notification?.title ?? '',
    body: notification?.body ?? '',
  });

  return params;
};

async function requestUserPermission() {
  const authStatus = await messaging().requestPermission();
  const enabled =
    authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
    authStatus === messaging.AuthorizationStatus.PROVISIONAL;

  if (enabled) {
    console.log('Authorization status:', authStatus);
  }
}

export const FbGetFcmToken = async () => {
  const fcmToken = await messaging().getToken();
  requestUserPermission();

  console.log('fcmToken:', fcmToken);
  await messaging().requestPermission({
    provisional: true,
  });
  return fcmToken;
};

export const FbBackgrdMsgHandler = () => {
  messaging().setBackgroundMessageHandler(async (remoteMessage) => {
    DisplayNotifee(MessageParams(remoteMessage));
    SetBadgeNotifee();
  });
};

export const FbDeviceHandler = messaging().onMessage(async (remoteMessage) => {
  console.log(remoteMessage, '알림이 오는지');

  DisplayNotifee(MessageParams(remoteMessage));
  SetBadgeNotifee();
});
