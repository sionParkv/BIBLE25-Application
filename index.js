/**
 * @format
 */

import { AppRegistry, Platform } from 'react-native';
import App from './App';
import appName from './app.json';

AppRegistry.registerComponent(appName[Platform.OS].name, () => App);
