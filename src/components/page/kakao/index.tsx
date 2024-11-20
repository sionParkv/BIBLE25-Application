import {
  getProfile as getKakaoProfile,
  login
} from '@react-native-seoul/kakao-login';
import ReactNativeIdfaAaid from '@sparkfabrik/react-native-idfa-aaid';
import axios from 'axios';
import { Text, View } from 'native-base';
import { useState } from 'react';
import { Platform, Pressable, StyleSheet } from 'react-native';
import { ScrollView } from 'react-native-gesture-handler';
import { useNativeNavigation } from '../../../hooks';

export default function KakaoScreen() {
  const [result, setResult] = useState<string | null>('');
  const { navigation, route } = useNativeNavigation();

  const signInWithKakao = async (): Promise<void> => {
    try {
      let adid: { id: string | null; isAdTrackingLimited: boolean } = {
        id: '',
        isAdTrackingLimited: false
      };
      await login();
      const profile = await getKakaoProfile();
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
          gender: profile?.gender,
          phone_number: profile?.phoneNumber,
          age: profile?.ageRange
        }
      );
      navigation.navigate('HomeScreen', {});
    } catch (err) {
      console.error(err);
    }
  };
  return (
    <View style={styles.container}>
      <View style={styles.resultContainer}>
        <ScrollView>
          <Text>{result}</Text>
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
      {/* <Pressable style={styles.button} onPress={() => getProfile()}>
        <Text style={styles.text}>프로필 조회</Text>
      </Pressable>
      <Pressable style={styles.button} onPress={() => getShippingAddresses()}>
        <Text style={styles.text}>배송주소록 조회</Text>
      </Pressable>
      <Pressable style={styles.button} onPress={() => unlinkKakao()}>
        <Text style={styles.text}>링크 해제</Text>
      </Pressable>
      <Pressable style={styles.button} onPress={() => signOutWithKakao()}>
        <Text style={styles.text}>카카오 로그아웃</Text>
      </Pressable> */}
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
