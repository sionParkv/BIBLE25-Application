import notifee from '@notifee/react-native';
import dayjs from 'dayjs';
import { FIREBASE_SEND_IMG } from './style';
export async function DisplayNotifee(notification: {
  title: string;
  body: string;
}) {
  const channelId = await notifee.createChannel({
    id: 'bible25',
    name: 'bible25 Channel'
  });

  await notifee.requestPermission();

  // await notifee.displayNotification({
  //   …notification,
  //   android: {
  //     channelId
  //   }
  // });

  await notifee.displayNotification({
    // title: `<b>${notification.title}</b>`,
    title: `<b>${notification.title}</b>`,
    subtitle: `${dayjs(new Date()).format('YYYY-MM-DD')}`,
    body: `${notification.body}`,
    android: {
      channelId,
      smallIcon: 'ic_launcher',

      largeIcon: require('../assets/img/ic_launcher.png') /*  largeIcon: FIREBASE_SEND_IMG */
      /*       smallIcon: require('../assets/img/main_m_12.png')
       */
    }
  });
}

export async function SetBadgeNotifee() {
  notifee.setBadgeCount(1);
}

export async function GetBadgeNotifee() {
  const result = await notifee.getBadgeCount();

  /*   const { count } = result;
   */
}
