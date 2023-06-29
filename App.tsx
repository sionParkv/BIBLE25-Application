import React, { useEffect } from 'react';
import { FrameProvider } from './src/provider/baseFrame/FrameProvider';
import { Navigator } from './src/components/navigator';
import ReduxProvider from './src/provider/redux/ReduxProvider';
import { FbBackgrdMsgHandler, FbDeviceHandler, requestUserPermission } from './src/utils/firebase';
import Toast from 'react-native-toast-message';

FbBackgrdMsgHandler();

function App(): JSX.Element {
  useEffect(() => {
    /* 임시 로직 정리 필요 */
    requestUserPermission();
    FbDeviceHandler();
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
