import React, { useEffect } from 'react';
import { FrameProvider } from './src/provider/baseFrame/FrameProvider';
import { Navigator } from './src/components/navigator';
import ReduxProvider from './src/provider/redux/ReduxProvider';
import {
  FbBackgrdMsgHandler,
  FbDeviceHandler,
  MessageParams,
  requestUserPermission
} from './src/utils/firebase';
import Toast from 'react-native-toast-message';

import messaging, {
  FirebaseMessagingTypes
} from '@react-native-firebase/messaging';
import { DisplayNotifee, SetBadgeNotifee } from './src/utils/notifee';
import { useNavigationState } from '@react-navigation/native';

// FbBackgrdMsgHandler();

function App(): JSX.Element {
  useEffect(() => {
    /* 임시 로직 정리 필요 */
    requestUserPermission();
    // FbDeviceHandler();
  }, []);

  useEffect(() => {
    const unsubscribe = messaging().onMessage(async (remoteMessage) => {
      DisplayNotifee(MessageParams(remoteMessage));
      await SetBadgeNotifee();
    });

    return unsubscribe;
  }, []);

  return (
    <>
      <FrameProvider>
        <ReduxProvider>
          <Navigator />
        </ReduxProvider>
      </FrameProvider>
      <Toast />
    </>
  );
}

export default App;
