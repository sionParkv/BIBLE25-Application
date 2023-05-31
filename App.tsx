import React from 'react';
import { FrameProvider } from './src/provider/baseFrame/FrameProvider';
import { Navigator } from './src/components/navigator';
import ReduxProvider from './src/provider/redux/ReduxProvider';
function App(): JSX.Element {
  return (
    <FrameProvider>
      <ReduxProvider>
        <Navigator />
      </ReduxProvider>
    </FrameProvider>
  );
}

export default App;
