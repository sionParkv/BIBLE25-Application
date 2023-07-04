import notifee from '@notifee/react-native';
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
    title: `<b>${notification.title}</span>`,
    subtitle: '23.07.04',
    body: `${notification.body}`,
    android: {
      channelId,
      largeIcon: FIREBASE_SEND_IMG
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
