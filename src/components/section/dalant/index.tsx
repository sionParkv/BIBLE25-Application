import {
  Image,
  Linking,
  NativeModules,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  AppState,
} from "react-native";
import { navigate } from "../../../../RootNavigation";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import { useCallback, useState, useRef, useEffect } from "react"; // useRef와 useEffect 추가
import axios from "axios";

interface DalantProps {
  point?: {
    account_email: string;
    adid: string;
    delete_points: number;
    get_points: number;
    lose_points: number;
    name: string;
    points: number;
    profile_nickname: string;
    userId: string;
  };
  user?: {
    company: string;
    id: number;
    point_type: string;
    points: number;
    time: string;
    today: string;
  } | null;
  hmacData?: number;
}

const RNAdPopcornRewardModule = NativeModules.RNAdPopcornRewardModule;
const { ReactWrapperModule } = NativeModules;

export default function Dalant({ point, user, hmacData }: DalantProps) {
  const navigation = useNavigation();
  const appState = useRef(AppState.currentState);

  // 오늘 획득한 포인트를 저장할 state 추가
  const [todayPoints, setTodayPoints] = useState<number>(0);

  // 포인트 조회 함수
  const fetchTodayPoints = async () => {
    if (point?.userId) {
      try {
        const response = await axios.get(
            `https://bible25backend.givemeprice.co.kr/point/sum?userId=${point.userId}&type=today`
        );

        // API 응답에서 포인트 데이터 추출 및 저장
        if (response.data && response.data.data) {
          setTodayPoints(response.data.data);
        } else {
          // response.data.data가 없는 경우 response.data 사용
          setTodayPoints(response.data);
        }
      } catch (error) {
        console.error("오늘 획득 포인트 조회 오류:", error);
      }
    }
  };

  // 앱 상태 변화 감지 (백그라운드 -> 포그라운드)
  useEffect(() => {
    const subscription = AppState.addEventListener('change', nextAppState => {
      if (
          appState.current.match(/inactive|background/) &&
          nextAppState === 'active'
      ) {
        // 앱이 백그라운드에서 포그라운드로 돌아올 때 포인트 조회
        fetchTodayPoints();
      }

      appState.current = nextAppState;
    });

    return () => {
      subscription.remove();
    };
  }, [point?.userId]);

  // 화면에 포커스될 때마다 포인트 조회
  useFocusEffect(
      useCallback(() => {
        fetchTodayPoints();

        // 클린업 함수
        return () => {
          // 필요한 경우 여기에 클린업 로직 추가
        };
      }, [point?.userId])
  );

  console.log(point);

  const onclick = () => {
    navigation.navigate("PointHistoryScreen", {
      point: point,
      user: user,
      todayPoints: todayPoints,
    });
  };

  const adpopcornClick = () => {
    //console.log("RNAdPopcornRewardModule",point?.userId)
    RNAdPopcornRewardModule.setUserId(point?.userId);
    RNAdPopcornRewardModule.openOfferwall();
  };

  const mangoLabClick = async () => {
    try {
      // 동적 파라미터 설정
      const url = `https://api.quizclick.io/web/k-virus/ads/2KPsLKZy?os=2&apikey=d03D2XDJGucBYmNCYNKw9VeEuCORegNH&uid=${point?.userId.toString()}&hmac=${hmacData?.toString()}&customStr=${point?.userId.toString()}&advId=${point?.adid.toString()}`;
      console.log(url);
      // URL을 열기
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      } else {
        console.error("Can't open URL:", url);
      }
    } catch (error) {
      console.error("Error opening MangoLab URL:", error);
    }
  };

  const tnkClick = () => {
    console.log(ReactWrapperModule);
    ReactWrapperModule.setUserName(point?.userId); // 유저 이름 설정
    ReactWrapperModule.setCoppa(0); // coppa 설정
    ReactWrapperModule.showOfferwallWithAtt();
  };

  const greenpClick = () => {
    NativeModules.GreenpModule.show();
  };

  return (
      <ScrollView>
        <TouchableOpacity style={styles.dalantCard} onPress={onclick}>
          <View style={styles.titleContainer}>
            <Text style={styles.title}>{point?.name}님 총 출금 가능 포인트</Text>
          </View>
          <View style={styles.mainContent}>
            <View style={styles.pointContainer}>
              <Image
                  source={require("../../../assets/img/pimage.png")}
                  style={styles.mainIcon}
              />
              <Text style={styles.mainPoints}>{point?.points}</Text>
              <Text style={{ fontSize: 14, marginTop: 100 }}>포인트</Text>
            </View>
            <Image
                source={require("../../../assets/img/daller.png")}
                style={styles.moneyBagImage}
            />
          </View>
          <View style={styles.divider} />
          <View style={styles.subContainer}>
            <View style={styles.subTitleContainer}>
              <Text style={styles.subTitle}>오늘 번 포인트</Text>
              <View style={styles.subPointContainer}>
                <Image
                    source={require("../../../assets/img/pimage.png")}
                    style={styles.subIcon}
                />
                {/* 오늘 획득한 포인트 표시 - API에서 가져온 데이터 사용 */}
                <Text style={styles.subPoints}>{todayPoints}포인트</Text>
              </View>
            </View>
            <Text style={styles.noteText}>
              당일 적립한 포인트는 다음 날 적용됩니다
            </Text>
          </View>
        </TouchableOpacity>
        <View style={styles.participationSection}>
          <Text style={styles.participationTitle}>
            참여 포인트도 놓치지 마세요
          </Text>
          <TouchableOpacity style={styles.coupangBanner} onPress={mangoLabClick}>
            <Image
                source={require("../../../assets/img/mangolab.png")}
                style={{ width: "100%", height: 100 }}
                resizeMode="cover"
            />
          </TouchableOpacity>
          <TouchableOpacity style={styles.coupangBanner} onPress={adpopcornClick}>
            <Image
                source={require("../../../assets/img/adpopcorn.png")}
                style={{ width: "100%", height: 100 }}
                resizeMode="cover"
            />
          </TouchableOpacity>
          <TouchableOpacity style={styles.coupangBanner} onPress={tnkClick}>
            <Image
                source={require("../../../assets/img/tnk.png")}
                style={{ width: "100%", height: 100 }}
                resizeMode="cover"
            />
          </TouchableOpacity>
          <TouchableOpacity style={styles.coupangBanner} onPress={greenpClick}>
            <Image
                source={require("../../../assets/img/point.png")}
                style={{ width: "100%", height: 100 }}
                resizeMode="cover"
            />
          </TouchableOpacity>
        </View>
      </ScrollView>
  );
}

const styles = StyleSheet.create({
  // 스타일 코드는 변경 없음
  dalantCard: {
    backgroundColor: "#ffffff",
    borderRadius: 20,
    padding: 20,
    margin: 16,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  titleContainer: {
    marginBottom: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: "600",
    color: "#333333",
  },
  mainContent: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 24,
  },
  pointContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  mainIcon: {
    width: 34,
    height: 34,
    marginRight: 8,
    marginTop: 90,
  },
  mainPoints: {
    marginTop: 90,
    fontSize: 30,
    fontWeight: "bold",
    color: "#333333",
  },
  moneyBagImage: {
    width: 97,
    height: 124,
  },
  subContainer: {
    marginBottom: 0,
  },
  subTitleContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  subTitle: {
    fontSize: 16,
    color: "#666666",
  },
  subPointContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  subIcon: {
    width: 16,
    height: 16,
    marginRight: 4,
  },
  subPoints: {
    fontSize: 16,
    color: "#333333",
  },
  noteText: {
    fontSize: 12,
    color: "#888888",
    marginTop: 4,
  },
  divider: {
    height: 1,
    backgroundColor: "#EEEEEE",
    marginBottom: 20,
  },
  bottomContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  bottomItem: {
    flex: 1,
    alignItems: "center",
  },
  bottomTitle: {
    fontSize: 14,
    color: "#666666",
    marginBottom: 8,
    justifyContent: "center",
  },
  bottomPointContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  bottomIcon: {
    width: 23,
    height: 23,
    marginRight: 6,
  },
  bottomPoints: {
    fontSize: 18,
    fontWeight: "600",
    color: "#333333",
  },
  participationSection: {
    marginHorizontal: 16,
    marginBottom: 16,
    flexDirection: "column",
  },
  participationTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333333",
    marginBottom: 12,
  },
  coupangBanner: {
    borderRadius: 12,
    overflow: "hidden",
    marginBottom: 10,
  },
  coupangImage: {
    width: 30,
    height: 30,
  },
});