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
  Animated,
  Dimensions,
} from "react-native";
import { navigate } from "../../../../RootNavigation";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import { useCallback, useState, useRef, useEffect } from "react";
import axios from "axios";
import { openMottoWeb } from "../../../utils/MottoWeb";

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
const { width } = Dimensions.get("window");

export default function Dalant({ point, user, hmacData }: DalantProps) {
  const navigation = useNavigation();
  const appState = useRef(AppState.currentState);
  const toastAnimation = useRef(new Animated.Value(-100)).current;
  const [todayPoints, setTodayPoints] = useState<number>(0);
  const [showToast, setShowToast] = useState<boolean>(false);
  const [earnedPoints, setEarnedPoints] = useState<number>(0);
  const [lastCompany, setLastCompany] = useState<string>("");
  const isFirstRun = useRef(true); // 첫 실행 여부를 확인하는 ref 추가
  const isToastActive = useRef(false); // 토스트가 현재 표시중인지 추적
  const pendingToastCheck = useRef(false); // 토스트 체크가 진행 중인지 추적
  const lastPointCheck = useRef(Date.now()); // 마지막 포인트 체크 시간 기록

  // 최적화된 상태 관리
  const isFirstRun = useRef(true);
  const isToastActive = useRef(false);
  const lastPointCheck = useRef(0);
  const fetchController = useRef<AbortController | null>(null);

  // 토스트 메시지 표시 함수 - 최적화
  const showCustomToast = useCallback(
      (company: string, points: number) => {
        if (isToastActive.current) return;

        isToastActive.current = true;
        setEarnedPoints(points);
        setLastCompany(company);
        setShowToast(true);

        toastAnimation.setValue(-100);

        Animated.sequence([
          Animated.timing(toastAnimation, {
            toValue: 20,
            duration: 300, // 더 빠른 애니메이션
            useNativeDriver: true,
          }),
          Animated.delay(2000), // 더 짧은 표시 시간
          Animated.timing(toastAnimation, {
            toValue: -100,
            duration: 300,
            useNativeDriver: true,
          }),
        ]).start(() => {
          setShowToast(false);
          isToastActive.current = false;
        });
      },
      [toastAnimation]
  );

  // 대폭 최적화된 포인트 조회 함수
  const fetchTodayPoints = useCallback(
      async (source: string = "unknown", forceUpdate: boolean = false) => {
        // 기본 유효성 검사
        if (!point?.userId) {
          console.log(`[${source}] userId가 없습니다`);
          return;
        }

        // 중복 요청 방지 - 간격을 200ms로 대폭 단축
        const now = Date.now();
        if (!forceUpdate && now - lastPointCheck.current < 200) {
          console.log(`[${source}] 너무 빠른 요청 - 무시`);
          return;
        }

        // 진행 중인 요청 취소
        if (fetchController.current) {
          fetchController.current.abort();
        }

        fetchController.current = new AbortController();
        lastPointCheck.current = now;

        try {
          console.log(`[${source}] 포인트 조회 시작`);
          setIsLoading(true);

          const oldPoints = todayPoints;

          // 타임아웃을 3초로 단축
          const response = await Promise.race([
            axios.get(
                `https://bible25backend.givemeprice.co.kr/point/sum?userId=${point.userId}&type=today`,
                {
                  signal: fetchController.current.signal,
                  timeout: 3000 // 3초 타임아웃
                }
            ),
            new Promise((_, reject) =>
                setTimeout(() => reject(new Error('Request timeout')), 3000)
            )
          ]) as any;

          let newPoints = 0;
          if (response.data && response.data.data !== undefined) {
            newPoints = response.data.data;
          } else {
            newPoints = response.data;
          }

          console.log(`[${source}] 포인트 조회 결과:`, { oldPoints, newPoints });

          // 즉시 상태 업데이트
          setTodayPoints(newPoints);

          // 첫 실행이 아니고 포인트가 증가했을 때만 토스트 표시
          if (!isFirstRun.current) {
            const pointsDiff = newPoints - oldPoints;
            if (pointsDiff > 0 && appState.current === "active" && lastCompany) {
              console.log(`[${source}] 토스트 표시:`, { pointsDiff, lastCompany });
              showCustomToast(lastCompany, pointsDiff);
            }
          } else {
            isFirstRun.current = false;
          }

        } catch (error: any) {
          if (error.name !== 'AbortError') {
            console.error(`[${source}] 포인트 조회 오류:`, error.message || error);
          }
        } finally {
          setIsLoading(false);
          fetchController.current = null;
        }
      },
      [point?.userId, todayPoints, lastCompany, showCustomToast]
  );

  // 최적화된 앱 상태 변화 감지
  useEffect(() => {
    // 즉시 포인트 조회
    fetchTodayPoints("initial-load", true);

    const subscription = AppState.addEventListener("change", (nextAppState) => {
      if (
          appState.current.match(/inactive|background/) &&
          nextAppState === "active"
      ) {
        console.log("앱 활성화 - 포인트 조회");
        // 지연 시간을 500ms로 대폭 단축
        setTimeout(() => {
          fetchTodayPoints("app-state-change", true);
        }, 500);
      }
      appState.current = nextAppState;
    });

    // 화면 포커스 리스너 최적화
    const unsubscribe = navigation.addListener("focus", () => {
      if (lastCompany === "모토") {
        console.log("모토클릭에서 돌아옴 - 포인트 조회");
        // 지연 시간을 1초로 단축
        setTimeout(() => {
          fetchTodayPoints("motto-return", true);
        }, 1000);
      } else {
        // 일반적인 경우 즉시 조회
        fetchTodayPoints("screen-focus");
      }
    });

    return () => {
      unsubscribe();
      subscription.remove();
      // 진행 중인 요청 취소
      if (fetchController.current) {
        fetchController.current.abort();
      }
    };
  }, [fetchTodayPoints, lastCompany]);

  // useFocusEffect 최적화 - 지연 시간 단축
  useFocusEffect(
      useCallback(() => {
        // 지연 시간을 300ms로 대폭 단축
        const timer = setTimeout(() => {
          fetchTodayPoints("screen-focus");
        }, 300);

        return () => {
          clearTimeout(timer);
        };
      }, [fetchTodayPoints])
  );

  // 포인트 새로고침 함수 제거

  const onclick = () => {
    navigation.navigate("PointHistoryScreen", {
      point: point,
      user: user,
      todayPoints: todayPoints,
    });
  };

  const adpopcornClick = () => {
    console.log("애드팝콘 클릭됨");
    setLastCompany("애드팝콘");
    RNAdPopcornRewardModule.setUserId(point?.userId);
    RNAdPopcornRewardModule.openOfferwall();
  };

  const mangoLabClick = async () => {
    try {
      console.log("망고랩 클릭됨");
      setLastCompany("자몽랩");
      const url = `https://api.quizclick.io/web/k-virus/ads/2KPsLKZy?os=2&apikey=d03D2XDJGucBYmNCYNKw9VeEuCORegNH&uid=${point?.userId?.toString()}&hmac=${hmacData?.toString()}&customStr=${point?.userId?.toString()}&advId=${point?.adid?.toString()}`;
      console.log(url);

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

  const mottoClick = async () => {
    console.log("모토클릭 클릭됨");
    setLastCompany("모토");
    const pubKey = "682fd8b91f7e7";
    await openMottoWeb(pubKey, point?.userId, point?.adid);
  };

  const tnkClick = () => {
    console.log("TNK팩토리 클릭됨");
    setLastCompany("TNK팩토리");
    ReactWrapperModule.setUserName(point?.userId);
    ReactWrapperModule.setCoppa(0);
    ReactWrapperModule.showOfferwallWithAtt();
  };

  const greenpClick = () => {
    console.log("그린피 클릭됨");
    setLastCompany("그린피");
    NativeModules.GreenpModule.show();
  };

  return (
      <>
        {/* 토스트 메시지 */}
        {showToast && (
            <Animated.View
                style={[
                  styles.toastContainer,
                  {
                    transform: [{ translateY: toastAnimation }],
                  },
                ]}
            >
              <Image
                  source={require("../../../assets/img/bibile25.png")}
                  style={styles.toastLogo}
                  resizeMode="contain"
              />
              <View style={styles.toastTextContainer}>
                <Text style={styles.toastTitle}>
                  {lastCompany} 포인트 적립 성공!
                </Text>
                <Text style={styles.toastMessage}>
                  {earnedPoints}P가 적립되었습니다.
                </Text>
              </View>
            </Animated.View>
        )}

        <ScrollView>
          <TouchableOpacity style={styles.dalantCard} onPress={onclick}>
            <View style={styles.titleContainer}>
              <Text style={styles.title}>
                {point?.name}님 총 출금 가능 포인트
              </Text>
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
                  <Text style={[styles.subPoints, isLoading && styles.loadingText]}>
                    {isLoading ? "로딩중..." : `${todayPoints}포인트`}
                  </Text>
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
            {/*<TouchableOpacity
                style={[styles.coupangBanner, { width: "100%" }]}
                onPress={mottoClick}
            >
              <Image
                  source={require("../../../assets/img/motto.png")}
                  style={{ width: "100%", height: 100, borderRadius: 12 }}
                  resizeMode="contain"
              />
            </TouchableOpacity>*/}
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
            <TouchableOpacity
                style={styles.coupangBanner}
                onPress={adpopcornClick}
            >
              <Image
                  source={require("../../../assets/img/adpopcorn.png")}
                  style={{ width: "100%", height: 100 }}
                  resizeMode="cover"
              />
            </TouchableOpacity>
            <TouchableOpacity
                style={styles.coupangBanner}
                onPress={mangoLabClick}
            >
              <Image
                  source={require("../../../assets/img/mangolab.png")}
                  style={{ width: "100%", height: 100 }}
                  resizeMode="cover"
              />
            </TouchableOpacity>
          </View>
        </ScrollView>
      </>
  );
}

const styles = StyleSheet.create({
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
  loadingText: {
    color: "#25BBA3",
    fontStyle: "italic",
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
  toastContainer: {
    position: "absolute",
    top: 0,
    left: 16,
    right: 16,
    backgroundColor: "white",
    borderRadius: 10,
    padding: 15,
    flexDirection: "row",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
    zIndex: 9999,
  },
  toastLogo: {
    width: 40,
    height: 40,
    marginRight: 10,
    borderRadius: 8,
  },
  toastTextContainer: {
    flex: 1,
  },
  toastTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#25BBA3",
    marginBottom: 2,
  },
  toastMessage: {
    fontSize: 14,
    color: "#333333",
  },
});