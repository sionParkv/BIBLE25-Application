import notifee from '@notifee/react-native';

export async function DisplayNotifee(notification: { title: string; body: string }) {
  const channelId = await notifee.createChannel({
    id: 'bible25',
    name: 'bible25 Channel',
  });

  await notifee.requestPermission();

  await notifee.displayNotification({
    ...notification,
    android: {
      channelId,
    },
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
