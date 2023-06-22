/**
 * @format
 */

import { AppRegistry, Platform } from 'react-native';
import App from './App';
import appName from './app.json';
import { FbBackgrdMsgHandler } from './src/utils/firebase';

function HeadlessCheck({ isHeadless }) {
  if (isHeadless) {
    return null;
  }

  return <App />;
}

AppRegistry.registerComponent(appName[Platform.OS].name, () => HeadlessCheck);
/* AppRegistry.registerHeadlessTask(appName[Platform.OS].name, () => FbBackgrdMsgHandler());
 */
