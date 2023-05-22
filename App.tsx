import React from 'react';
import { FrameProvider } from './src/provider/baseFrame/FrameProvider';
import { Navigator } from './src/components/navigator';
function App(): JSX.Element {
  return (
    <FrameProvider>
      <Navigator />
    </FrameProvider>
  );
}

export default App;
