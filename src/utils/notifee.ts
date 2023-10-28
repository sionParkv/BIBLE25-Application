import notifee, { AndroidImportance } from '@notifee/react-native';
import dayjs from 'dayjs';
import { FIREBASE_SEND_IMG } from './style';
export async function DisplayNotifee(notification: {
  title: string;
  body: string;
}) {
  const channelId = await notifee.createChannel({
    id: 'bible25',
    name: 'bible25 Channel',
    importance: AndroidImportance.HIGH,
    vibration: true
  });

  await notifee.requestPermission();

  await notifee.displayNotification({
    title: `${notification.title}`,
    // subtitle: `${dayjs(new Date()).format('YYYY-MM-DD')}`,
    body: `${notification.body}`,
    android: {
      channelId,
      smallIcon: 'ic_launcher',
      // vibrationPattern: [300],
      largeIcon: require('../assets/img/ic_launcher.png'), /*  largeIcon: FIREBASE_SEND_IMG */
      smallIconLevel: require('../assets/img/main_m_12.png'),
      actions: [
        {
          title: 'Mark as Read',
          pressAction: {
            id: 'read',
          },
        },
      ],

    }
  });
}

export async function SetBadgeNotifee() {
  notifee.setBadgeCount(1);
}

export async function SetBage() {
  notifee.setBadgeCount(0);
}

export async function GetBadgeNotifee() {
  const result = await notifee.getBadgeCount();

  /*   const { count } = result;
   */
}
