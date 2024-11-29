import {
  getProfile as getKakaoProfile,
  login,
  unlink
} from '@react-native-seoul/kakao-login';
import ReactNativeIdfaAaid from '@sparkfabrik/react-native-idfa-aaid';
import axios from 'axios';
import { Text, useDisclose, View } from 'native-base';
import { useEffect } from 'react';
import { BackHandler, Platform, Pressable, StyleSheet } from 'react-native';
import DeviceInfo from 'react-native-device-info';
import RNExitApp from 'react-native-exit-app';
import { ScrollView } from 'react-native-gesture-handler';
import SplashScreen from 'react-native-splash-screen';
import { useNativeNavigation } from '../../../hooks';

export default function KakaoScreen() {
  const { isOpen, onOpen, onClose } = useDisclose();
  const { navigation, route } = useNativeNavigation();

  const unlinkKakao = async (): Promise<void> => {
    try {
      await unlink();
      console.log('카카오 계정 연결 해제 성공');
    } catch (error) {
      console.error('카카오 계정 연결 해제 실패:', error);
    }
  };

  const signInWithKakao = async (): Promise<void> => {
    try {
      let adid: { id: string | null; isAdTrackingLimited: boolean } = {
        id: '',
        isAdTrackingLimited: false
      };

      await unlinkKakao();

      await login();

      const profile = await getKakaoProfile();
      const model = DeviceInfo.getModel(); // 동기 호출
      const carrier = await DeviceInfo.getCarrier(); // 비동기 호출

      if (Platform.OS === 'android') {
        adid = await ReactNativeIdfaAaid.getAdvertisingInfo();
      } else if (Platform.OS === 'ios') {
        if (Platform.Version === '17.4') {
          adid =
            await ReactNativeIdfaAaid.getAdvertisingInfoAndCheckAuthorization(
              true
            );
        } else {
          adid = await ReactNativeIdfaAaid.getAdvertisingInfo();
        }
      }
      await axios.post(
        `https://bible25backend.givemeprice.co.kr/login/kakaoid`,
        {
          profile_nickname: profile.nickname,
          account_email: profile.email,
          name: profile.name,
          adid: adid?.id,
          phone_number: profile?.phoneNumber,
          age: profile?.ageRange,
          gender: profile?.gender,
          model: model || '',
          carrier: carrier || ''
        }
      );
    } catch (err) {
      console.error(err);
    }
    navigation.replace('DrawerScreens');
  };

  useEffect(() => {
    onOpen();
    SplashScreen.hide();
    BackHandler.addEventListener('hardwareBackPress', () => {
      BackHandler.exitApp();
      RNExitApp.exitApp();
      return true;
    });
    return () => {
      BackHandler.removeEventListener('hardwareBackPress', () => {
        BackHandler.exitApp();
        RNExitApp.exitApp();
        return true;
      });
    };
  }, []);

  return (
    <View style={styles.container}>
      <View style={styles.resultContainer}>
        <ScrollView>
          <View style={{ height: 100 }} />
        </ScrollView>
      </View>
      <Pressable
        style={styles.button}
        onPress={() => {
          signInWithKakao();
        }}
      >
        <Text style={styles.text}>카카오 로그인</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: '100%',
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingBottom: 100
  },
  resultContainer: {
    flexDirection: 'column',
    width: '100%',
    padding: 24
  },
  button: {
    backgroundColor: '#FEE500',
    borderRadius: 40,
    borderWidth: 1,
    width: 250,
    height: 40,
    paddingHorizontal: 20,
    paddingVertical: 10,
    marginTop: 10
  },
  text: {
    textAlign: 'center'
  }
});
