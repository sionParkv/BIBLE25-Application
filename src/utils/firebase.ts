import messaging, {
  FirebaseMessagingTypes
} from '@react-native-firebase/messaging';

import { DisplayNotifee, SetBadgeNotifee } from './notifee';
import { Alert, PermissionsAndroid, Platform } from 'react-native';
import { PERMISSIONS, check, request } from 'react-native-permissions';
import { baseAxios } from '../api';
import { api } from '../api/define';
import Geolocation from 'react-native-geolocation-service';
import { CheckUpgradeYN } from './market';
import { defaultStorage } from './mmkv';

export const MessageParams = (
  remoteMessage: FirebaseMessagingTypes.RemoteMessage
) => {
  const { notification } = remoteMessage;

  const params = Object.assign({
    title: notification?.title ?? '',
    body: notification?.body ?? ''
  });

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
    const token = await FbGetFcmToken();

    try {
      if (authorizationStatus === messaging.AuthorizationStatus.AUTHORIZED) {
        console.log('User has notification permissions enabled.');
      } else if (
        authorizationStatus === messaging.AuthorizationStatus.PROVISIONAL
      ) {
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
    //  requestUserLocation();
    //const isCheck = CheckUpgradeYN(); // promise
    //console.log('::test', isCheck);
  } else if (Platform.OS === 'ios') {
    iosRequestPermission();
  }

  await requestUserOnlyLocation();
}

// export function fetchSql(
//   db: SQLite.SQLiteDatabase,
//   sql: string,
//   machingData: any[],
//   item?: number
// ): Promise<any> {
//   return new Promise((resolve: any, reject) => {
//     db.transaction(
//       (tx) => {
//         // Apply query optimization techniques
//         tx.executeSql(sql, machingData, (tx, results) => {
//           const { rows } = results;

//           if (item !== undefined) {
//             resolve(rows.item(item));
//           } else {
//             resolve(rows.raw());
//           }
//         });
//       },
//       (error) => {
//         reject(error);
//       }
//     );
//   });
// }

export const FbGetFcmToken = async () => {
  const fcmToken = await messaging().getToken();
  return fcmToken;
};

export const FbBackgrdMsgHandler = () => {
  messaging().setBackgroundMessageHandler(async (remoteMessage) => {
    /* await */ DisplayNotifee(MessageParams(remoteMessage));
    await SetBadgeNotifee();
  });
};

export const FbDeviceHandler = messaging().onMessage(async (remoteMessage) => {
  /* await */ DisplayNotifee(MessageParams(remoteMessage));
  await SetBadgeNotifee();
});

export const iosHeadlessCheck = async () => {
  const result = await messaging().getIsHeadless();

  return result;
};
