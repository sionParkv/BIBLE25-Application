import React, { memo, useEffect } from 'react';
import { FrameProvider } from './src/provider/baseFrame/FrameProvider';
import { Navigator } from './src/components/navigator';
import ReduxProvider from './src/provider/redux/ReduxProvider';
import {
  FbBackgrdMsgHandler,
  FbDeviceHandler,
  FbGetFcmToken,
  iosHeadlessCheck,
  requestUserPermission,
} from './src/utils/firebase';
import { PERMISSIONS, check } from 'react-native-permissions';
import { Platform } from 'react-native';

/* FbBackgrdMsgHandler(); */
function App(): JSX.Element {
  useEffect(() => {
    requestUserPermission();
    FbDeviceHandler();

    async () => {
      console.log(await FbGetFcmToken());
      console.log(await iosHeadlessCheck());
    };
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
