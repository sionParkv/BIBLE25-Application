import React, { useEffect, useState, useRef } from "react";
import { View, StyleSheet, InteractionManager, ActivityIndicator } from "react-native";
import {
    BannerAd,
    BannerAdSize,
    MobileAds,
} from "react-native-google-mobile-ads";

const RetryBannerAd = () => {
    const [adLoaded, setAdLoaded] = useState(false);
    const [adLoadFailed, setAdLoadFailed] = useState(false);
    const [isInitialized, setIsInitialized] = useState(false);
    const [retryAttempt, setRetryAttempt] = useState(0);
    const maxRetries = 3; // 최대 재시도 횟수
    const retryTimerRef = useRef(null);

    const finalAdUnitId = "ca-app-pub-1162719494234001/2683008272";

    // 컴포넌트 마운트 시 광고 초기화
    useEffect(() => {
        const task = InteractionManager.runAfterInteractions(() => {
            MobileAds()
                .initialize()
                .then(() => {
                    console.log('Mobile Ads initialized successfully');
                    setIsInitialized(true);
                })
                .catch(error => {
                    console.error('Mobile Ads initialization failed:', error);
                    setAdLoadFailed(true);
                });
        });

        return () => {
            task.cancel();
            // 클린업: 타이머 정리
            if (retryTimerRef.current) {
                clearTimeout(retryTimerRef.current);
            }
        };
    }, []);

    // 광고 로드 실패 시 재시도 로직
    useEffect(() => {
        if (adLoadFailed && retryAttempt < maxRetries && isInitialized) {
            console.log(`광고 로드 재시도... (${retryAttempt + 1}/${maxRetries})`);

            // 지수 백오프로 재시도 시간 설정 (1초, 2초, 4초...)
            const retryDelay = Math.pow(2, retryAttempt) * 1000;

            retryTimerRef.current = setTimeout(() => {
                setAdLoadFailed(false);
                setAdLoaded(false);
                setRetryAttempt(prev => prev + 1);
            }, retryDelay);
        }
    }, [adLoadFailed, retryAttempt, isInitialized]);

    // 광고 로드 실패 시 처리
    const handleAdFailedToLoad = (error) => {
        console.error("Banner ad failed to load:", error);
        setAdLoadFailed(true);
        setAdLoaded(true); // 로딩 인디케이터를 숨기기 위해
    };

    // 광고 로드 성공 시 처리
    const handleAdLoaded = () => {
        console.log("Banner ad loaded successfully");
        setAdLoaded(true);
        setAdLoadFailed(false);
        // 성공하면 재시도 카운터 리셋
        setRetryAttempt(0);
    };

    // 모든 재시도 실패 시
    if (adLoadFailed && retryAttempt >= maxRetries) {
        // 최소 공간만 차지 (완전히 사라지지는 않음)
        return <View style={styles.adSpaceFailed} />;
    }

    return (
        <View style={styles.container}>
            {!adLoaded && (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="small" color="#666666" />
                </View>
            )}

            <View style={[
                styles.adContainer,
                { opacity: adLoaded ? 1 : 0, position: adLoaded ? 'relative' : 'absolute' }
            ]}>
                <BannerAd
                    unitId={finalAdUnitId}
                    size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER}
                    requestOptions={{
                        requestNonPersonalizedAdsOnly: true,
                        // 다양한 키워드 추가로 광고 매칭 가능성 증가
                        // keywords: ['fashion', 'technology', 'lifestyle', 'game', 'health'],
                        // // 광고 로드에 더 많은 시간 허용
                        // httpTimeoutMs: 30000,
                    }}
                    onAdLoaded={handleAdLoaded}
                    onAdFailedToLoad={handleAdFailedToLoad}
                />
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        width: '100%',
        alignItems: 'center',
        marginVertical: 4,
        height: '100%',
    },
    loadingContainer: {
        height: 50,
        width: '100%',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#f8f8f8',
    },
    adContainer: {
        width: '100%',
        alignItems: 'center',
    },
    adSpaceFailed: {
        height: 2,
    }
});

export default RetryBannerAd;