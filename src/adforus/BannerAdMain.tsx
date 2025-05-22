import React, { useEffect, useState, useRef } from 'react';
import {
    View,
    StyleSheet,
    NativeModules,
    NativeEventEmitter,
    EmitterSubscription,
    Dimensions,
    Platform,
    PixelRatio
} from 'react-native';

const { AdMobBannerModule } = NativeModules;
const adMobEventEmitter = new NativeEventEmitter(AdMobBannerModule);

interface NativeBannerAdMainProps {
    adUnitId?: string;
    adSize?: 'BANNER' | 'LARGE_BANNER' | 'MEDIUM_RECTANGLE' | 'FULL_BANNER' | 'LEADERBOARD' | 'SMART_BANNER';
    style?: any;
    onAdLoaded?: () => void;
    onAdFailedToLoad?: (error: any) => void;
    onAdClicked?: () => void;
    refreshKey?: number; // 광고 새로고침을 위한 키
    topMargin?: number; // 상단 마진 설정 (px 단위)
    position?: 'top' | 'bottom'; // 광고 위치 설정
}

const NativeBannerAdMain: React.FC<NativeBannerAdMainProps> = ({
                                                                   adUnitId = 'ca-app-pub-1162719494234001/2852071220', // 테스트 광고 단위 ID
                                                                   adSize = 'FULL_BANNER',
                                                                   style,
                                                                   onAdLoaded,
                                                                   onAdFailedToLoad,
                                                                   onAdClicked,
                                                                   topMargin = 200, // 기본값: 상단에서 200px
                                                                   position = 'top', // 기본값: 상단 위치
                                                               }) => {
    const [isAdLoaded, setIsAdLoaded] = useState(false);
    const [isAdVisible, setIsAdVisible] = useState(false);
    const [isInitialized, setIsInitialized] = useState(false);
    const eventSubscriptions = useRef<EmitterSubscription[]>([]);
    const adInstanceId = useRef<string>(`banner_${Date.now()}_${Math.random()}`);

    // 광고 크기에 따른 높이 계산 (dp 단위)
    const getAdHeight = () => {
        const { width } = Dimensions.get('window');

        switch (adSize) {
            case 'BANNER':
                // 320x50dp - 표준 배너
                return 50;
            case 'LARGE_BANNER':
                // 320x100dp - 큰 배너
                return 100;
            case 'MEDIUM_RECTANGLE':
                // 300x250dp - 중간 사각형 (가장 수익성 높음)
                return 250;
            case 'FULL_BANNER':
                // 468x60dp - 전체 배너
                return 60;
            case 'LEADERBOARD':
                // 728x90dp - 리더보드 (태블릿용)
                return 90;
            case 'SMART_BANNER':
                // 기기 크기에 따라 자동 조정
                const screenWidth = PixelRatio.getPixelSizeForLayoutSize(width);
                if (screenWidth >= 728) {
                    return 90; // 태블릿: 728x90dp
                } else if (screenWidth >= 468) {
                    return 60; // 큰 폰: 468x60dp
                } else {
                    return 50; // 일반 폰: 320x50dp
                }
            default:
                return 50;
        }
    };

    // 광고 너비 계산 (필요한 경우)
    const getAdWidth = () => {
        const { width } = Dimensions.get('window');

        switch (adSize) {
            case 'BANNER':
            case 'LARGE_BANNER':
                return Math.min(320, width); // 좌우 여백 제거
            case 'MEDIUM_RECTANGLE':
                return Math.min(300, width);
            case 'FULL_BANNER':
                return Math.min(468, width);
            case 'LEADERBOARD':
                return Math.min(728, width);
            case 'SMART_BANNER':
                return width - 20; // 화면 너비에 맞춤
            default:
                return Math.min(320, width);
        }
    };

    useEffect(() => {
        setupAd();

        return () => {
            cleanup();
        };
    }, []);


    // topMargin이나 position이 변경되면 광고 재생성
    useEffect(() => {
        if (isInitialized) {
            createBannerAd();
        }
    }, [topMargin, position]);

    const setupEventListeners = () => {
        // 기존 리스너 제거
        removeEventListeners();

        const subscriptions: EmitterSubscription[] = [];

        // AdMob 초기화 완료
        subscriptions.push(
            adMobEventEmitter.addListener('onAdMobInitialized', () => {
                console.log(`[${adInstanceId.current}] AdMob 초기화 완료`);
                setIsInitialized(true);
                createBannerAd();
            })
        );

        // 광고 로드 완료
        subscriptions.push(
            adMobEventEmitter.addListener('onAdLoaded', () => {
                console.log(`[${adInstanceId.current}] 광고 로드 완료`);
                setIsAdLoaded(true);
                setIsAdVisible(true);
                onAdLoaded?.();

                // 광고 자동 표시
                AdMobBannerModule.showBanner().catch(console.error);
            })
        );

        // 광고 로드 실패
        subscriptions.push(
            adMobEventEmitter.addListener('onAdFailedToLoad', (error) => {
                console.error(`[${adInstanceId.current}] 광고 로드 실패:`, error);
                setIsAdLoaded(false);
                setIsAdVisible(false);
                onAdFailedToLoad?.(error);

                // 실패 시 재시도 (5초 후)
                setTimeout(() => {
                    if (isInitialized) {
                        console.log(`[${adInstanceId.current}] 광고 재시도`);
                        AdMobBannerModule.loadAd().catch(console.error);
                    }
                }, 5000);
            })
        );

        // 광고 클릭
        subscriptions.push(
            adMobEventEmitter.addListener('onAdClicked', () => {
                console.log(`[${adInstanceId.current}] 광고 클릭됨`);
                onAdClicked?.();
            })
        );

        // 광고 노출
        subscriptions.push(
            adMobEventEmitter.addListener('onAdImpression', () => {
                console.log(`[${adInstanceId.current}] 광고 노출 기록됨`);
            })
        );

        eventSubscriptions.current = subscriptions;
    };

    const removeEventListeners = () => {
        eventSubscriptions.current.forEach(subscription => {
            subscription.remove();
        });
        eventSubscriptions.current = [];
    };

    const setupAd = async () => {
        try {
            // 이벤트 리스너 설정
            setupEventListeners();

            // AdMob 초기화 (이미 초기화되어 있어도 안전함)
            await AdMobBannerModule.initialize();
            console.log(`[${adInstanceId.current}] AdMob 초기화 요청 완료`);
        } catch (error) {
            console.error(`[${adInstanceId.current}] AdMob 초기화 실패:`, error);
        }
    };

    const createBannerAd = async () => {
        try {
            // 기존 광고 제거
            await AdMobBannerModule.destroyBanner().catch(() => {});

            // 새 배너 광고 생성 (topMargin과 position 적용)
            await AdMobBannerModule.createBannerAdWithMargin(
                adUnitId,
                adSize,
                position, // 'top' 또는 'bottom'
                topMargin // 사용자 지정 상단 마진
            );

            // 광고 로드
            await AdMobBannerModule.loadAd();
            console.log(`[${adInstanceId.current}] 배너 광고 생성 및 로드 요청 완료 (topMargin: ${topMargin}px, position: ${position})`);
        } catch (error) {
            console.error(`[${adInstanceId.current}] 배너 생성 실패:`, error);
        }
    };

    const refreshAd = async () => {
        try {
            console.log(`[${adInstanceId.current}] 광고 새로고침 시작`);
            setIsAdLoaded(false);
            setIsAdVisible(false);

            // 새 광고 로드
            await AdMobBannerModule.loadAd();
        } catch (error) {
            console.error(`[${adInstanceId.current}] 광고 새로고침 실패:`, error);
        }
    };

    const cleanup = async () => {
        try {
            removeEventListeners();
            await AdMobBannerModule.destroyBanner();
            console.log(`[${adInstanceId.current}] 광고 정리 완료`);
        } catch (error) {
            console.error(`[${adInstanceId.current}] 광고 정리 실패:`, error);
        }
    };

    // 광고가 로드되지 않은 경우 최소 높이만 유지
    if (!isAdVisible) {
        return <View style={[styles.hiddenContainer, { height: 10 }]} />;
    }

    const adHeight = getAdHeight();
    const adWidth = getAdWidth();

    return (
        <View style={[
            styles.adContainer,
            {
                height: adHeight + 10, // 상하 여백 5씩
                width: adWidth,
                maxWidth: '100%',
            },
            style
        ]}>
            {/* 광고는 네이티브에서 직접 렌더링되므로 여기는 공간만 확보 */}
            <View style={[styles.placeholder, { height: adHeight, width: adWidth }]} />
        </View>
    );
};

const styles = StyleSheet.create({
    adContainer: {
        backgroundColor: 'transparent',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
        alignSelf: 'center', // 가운데 정렬
        paddingVertical: 5, // 상하 여백
    },
    hiddenContainer: {
        width: '100%',
        backgroundColor: 'transparent',
    },
    placeholder: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    debugInfo: {
        position: 'absolute',
        top: 2,
        right: 2,
        zIndex: 1000,
        backgroundColor: 'rgba(0,0,0,0.7)',
        borderRadius: 4,
        padding: 2,
    },
    debugDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        marginBottom: 2,
    },
    debugText: {
        alignItems: 'center',
    },
    debugTextLine: {
        flexDirection: 'row',
    },
    debugTextChar: {
        width: 3,
        height: 3,
        marginHorizontal: 1,
    },
});

export default NativeBannerAdMain;