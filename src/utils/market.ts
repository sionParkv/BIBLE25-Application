import { Linking } from 'react-native';
import VersionCheck from 'react-native-version-check';
import { APP_STORE_URL } from './style';

export async function OpenMarketUrl(id: number, url: string) {
  Linking.openURL(url);
}

export async function OnlyMarketUrl(url: string) {
  Linking.openURL(url);
}

export const CheckUpgradeYN = (): boolean => {
  let isUpgrade = false;
  VersionCheck.getLatestVersion().then((latestVersion) => {
    if (latestVersion !== VersionCheck.getCurrentVersion()) {
      Linking.openURL(APP_STORE_URL);
      isUpgrade = true;
    }
  });

  return isUpgrade;
};
