import React, { useEffect } from 'react';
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

FbBackgrdMsgHandler();

function App(): JSX.Element {
  useEffect(() => {
    /* 임시 로직 정리 필요 */
    requestUserPermission();
    FbDeviceHandler();

    (async () => {
      /* console.log(await FbGetFcmToken(), 'sedfsdfsd'); */
      /* console.log(await iosHeadlessCheck()); */
    })();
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
