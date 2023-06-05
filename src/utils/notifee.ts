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
  /*   const storage = await AsyncStorage.getItem('user');

  if (storage) {
    const result = JSON.parse(storage);

    const { id } = result;
    // 임시 고정 -> 수정 필요
    const getBadge = await axios.post(
      'http://www.givemeprice.co.kr/api/v1/member/badge',
      { id },
    );

    const { badgeCnt } = getBadge.data; */

  notifee.setBadgeCount(1);
}

export async function GetBadgeNotifee() {
  const result = await notifee.getBadgeCount();

  /*   const { count } = result;
   */
}
