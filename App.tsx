import React, { useEffect } from 'react';
import { FrameProvider } from './src/provider/baseFrame/FrameProvider';
import { Navigator } from './src/components/navigator';
import ReduxProvider from './src/provider/redux/ReduxProvider';
import { FbBackgrdMsgHandler, FbDeviceHandler, FbGetFcmToken } from './src/utils/firebase';
import messaging, { FirebaseMessagingTypes } from '@react-native-firebase/messaging';
import { Alert } from 'react-native';

FbBackgrdMsgHandler();
FbDeviceHandler();
function App(): JSX.Element {
  FbGetFcmToken();

  useEffect(() => {
    const unsubscribe = messaging().onMessage(async (remoteMessage) => {
      Alert.alert('A new FCM message arrived!', JSON.stringify(remoteMessage));
    });

    return unsubscribe;
  }, []);

  return (
    <FrameProvider>
      <ReduxProvider>
        <Navigator />
      </ReduxProvider>
    </FrameProvider>
  );
}

export default App;
