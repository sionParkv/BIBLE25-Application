import { Linking } from 'react-native';
import { api } from '../api/define';
import { useSwrMutate } from '../hooks';

export async function OpenMarketUrl(id: number, url: string) {
  Linking.openURL(url);
}
