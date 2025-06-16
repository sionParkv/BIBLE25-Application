import React, { useEffect, useRef, useState, useCallback } from "react";
import {
    FlatList,
    FlatListProps,
    Platform,
    StyleProp,
    StyleSheet,
    View,
    ViewStyle,
} from "react-native";
import TrackPlayer, { Event, State, useTrackPlayerEvents } from 'react-native-track-player';
import { Toast } from "react-native-toast-message/lib/src/Toast";
import { defaultStorage } from "../../../utils/mmkv";
import ConectionPageBar from "../pagebar/connec";
import BannerAdMain from "../../../adforus/BannerAdMain";
import { bibleSetting, defineSQL, fetchSql } from '../../../utils';
import { useBibleReading } from '../../../utils/useBibleReading';

interface Props extends FlatListProps<any> {
    style?: StyleProp<ViewStyle>;
    contentContainerStyle?: StyleProp<ViewStyle>;
    onRefresh?: () => Promise<any>;
    onPressforward: any;
    onPressNext: any;
    isPlaying: any;
    setIsPlaying: any;
    autoPlay: any;
    setAutoPlay: any;
    onReadStatusChange?: (book: number, chapter: number, isRead: boolean) => void;
    isAutoProgressEnabled?: boolean;
    sound?: boolean;
}

const ConectionContainerFlatList = ({
                                        style,
                                        contentContainerStyle,
                                        onRefresh,
                                        onPressforward,
                                        onPressNext,
                                        isPlaying,
                                        setIsPlaying,
                                        autoPlay,
                                        setAutoPlay,
                                        onReadStatusChange,
                                        isAutoProgressEnabled = false,
                                        sound = false,
                                        ...rest
                                    }: Props) => {
    const scrollRef = useRef<FlatList>(null);
    const latlon = defaultStorage.getString("latlon")?.split("|");
    const latData = latlon?.[0] ?? 0;
    const lonData = latlon?.[1] ?? 0;
    const [adKey, setAdKey] = useState(0);
    const BOOK = defaultStorage.getNumber("bible_book_connec") ?? 1;
    const JANG = defaultStorage.getNumber("bible_jang_connec") ?? 1;

    // 읽기 상태 관리를 위한 hook
    const {
        isChapterReadSync,
        markChapterAsRead,
        markChapterAsUnread,
        planData,
        updateReadingTableCache,
        loadReadingTableData
    } = useBibleReading();

    // 자동 진행 처리 중 상태 및 이전 상태 추적
    const [isAutoProcessing, setIsAutoProcessing] = useState(false);
    const [previousState, setPreviousState] = useState<State | null>(null);
    const [hasQueueEnded, setHasQueueEnded] = useState(false);

    useEffect(() => {
        scrollRef.current &&
        scrollRef.current.scrollToOffset({ offset: 0, animated: false });
    }, [BOOK, JANG]);

    // 컴포넌트 마운트 시 상태 초기화
    useEffect(() => {
        setIsAutoProcessing(false);
        setHasQueueEnded(false);
        setPreviousState(null);
    }, [BOOK, JANG]);

    // TrackPlayer 이벤트 리스너
    useTrackPlayerEvents([
        Event.PlaybackState,
        Event.PlaybackQueueEnded,
        Event.PlaybackTrackChanged
    ], async (event) => {
        console.log(`TrackPlayer Event: ${event.type}`, event);

        // 자동 진행이 비활성화되어 있거나 오디오가 꺼져있으면 리턴
        if (!isAutoProgressEnabled || !sound) {
            console.log(`Auto progress disabled or sound off: autoProgress=${isAutoProgressEnabled}, sound=${sound}`);
            return;
        }

        // 이미 처리 중이면 리턴
        if (isAutoProcessing) {
            console.log('Already processing auto progress, skipping...');
            return;
        }

        switch (event.type) {
            case Event.PlaybackState:
                console.log(`Playback state: ${event.state}, Previous: ${previousState}`);

                // ended 상태에서 stopped로 변경되는 경우 (재생 완료)
                if (previousState === State.Ended && event.state === State.Stopped) {
                    console.log('Audio playback completed (ended -> stopped) - triggering auto progress');
                    await handleAutoProgress();
                }
                // ended 상태 자체로도 처리 (백업)
                else if (event.state === State.Ended) {
                    console.log('Audio playback ended - setting flag for auto progress');
                    // 짧은 지연 후 자동 진행 실행
                    setTimeout(async () => {
                        if (!isAutoProcessing) {
                            console.log('Executing delayed auto progress from ended state');
                            await handleAutoProgress();
                        }
                    }, 500);
                }

                setPreviousState(event.state);
                break;

            case Event.PlaybackQueueEnded:
                console.log('PlaybackQueueEnded - setting flag');
                setHasQueueEnded(true);
                // 큐 종료 후 잠시 대기 후 자동 진행
                setTimeout(async () => {
                    if (hasQueueEnded && !isAutoProcessing) {
                        console.log('Executing auto progress from queue ended');
                        await handleAutoProgress();
                    }
                }, 1000);
                break;

            case Event.PlaybackTrackChanged:
                // 트랙이 null이 되면 완전히 종료된 것
                if (event.track === null && (hasQueueEnded || previousState === State.Ended)) {
                    console.log('Track changed to null after completion - triggering auto progress');
                    setTimeout(async () => {
                        if (!isAutoProcessing) {
                            await handleAutoProgress();
                        }
                    }, 500);
                }
                break;
        }
    });

    // 자동 진행 로직
    const handleAutoProgress = useCallback(async () => {
        if (isAutoProcessing) {
            console.log('Auto progress already in progress, skipping...');
            return;
        }

        console.log(`Starting auto progress for ${BOOK}:${JANG}`);
        setIsAutoProcessing(true);

        try {
            // 1. 현재 장을 읽었음으로 자동 체크
            console.log('Marking chapter as read...');
            await markCurrentChapterAsRead();

            // 2. 사용자가 상태 변화를 인지할 수 있도록 대기
            console.log('Waiting for user recognition...');
            await new Promise(resolve => setTimeout(resolve, 1500));

            // 3. 토스트 메시지 표시
            Toast.show({
                type: "success",
                text1: "📖 읽기 완료",
                text2: "다음 장으로 자동 이동합니다.",
                visibilityTime: 2000,
                position: "top",
            });

            // 4. 잠시 더 대기 후 다음 장으로 자동 이동
            console.log('Moving to next chapter...');
            await new Promise(resolve => setTimeout(resolve, 1000));
            handleAutoNext();

            console.log('Auto progress completed successfully');

        } catch (error) {
            console.error('Auto progress error:', error);
            Toast.show({
                type: "error",
                text1: "자동 진행 오류",
                text2: "수동으로 다음 장으로 이동해주세요.",
                visibilityTime: 3000,
                position: "top",
            });
        } finally {
            // 상태 초기화
            setIsAutoProcessing(false);
            setHasQueueEnded(false);
            setPreviousState(null);
        }
    }, [BOOK, JANG, isAutoProcessing]);

    // 현재 장을 읽었음으로 표시하는 함수
    const markCurrentChapterAsRead = useCallback(async () => {
        try {
            console.log(`Marking chapter ${BOOK}:${JANG} as read`);

            const settingSelectSql = `${defineSQL(['read'], 'SELECT', 'reading_table', {
                WHERE: { BOOK: '?', JANG: '?' }
            })}`;

            const settingInsertSql = `${defineSQL(
                ['book', 'jang', 'read', 'time'],
                'INSERT',
                'reading_table',
                {}
            )}`;

            const settingUpdateSql = `${defineSQL(
                ['read', 'time'],
                'UPDATE',
                'reading_table',
                {
                    WHERE: { BOOK, JANG }
                }
            )}`;

            const result = await fetchSql(bibleSetting, settingSelectSql, [BOOK, JANG], 0);

            // reading_table 업데이트
            if (result) {
                await fetchSql(bibleSetting, settingUpdateSql, [
                    'true',
                    String(new Date())
                ]);
                console.log('Updated existing reading record');
            } else {
                await fetchSql(bibleSetting, settingInsertSql, [
                    BOOK,
                    JANG,
                    'true',
                    String(new Date())
                ]);
                console.log('Created new reading record');
            }

            // 캐시 업데이트
            updateReadingTableCache(BOOK, JANG, true);

            // 일독 계획 데이터도 업데이트 (있는 경우)
            if (planData) {
                await markChapterAsRead(BOOK, JANG);
                console.log('Updated plan data');
            }

            // 상위 컴포넌트에 알림
            if (onReadStatusChange) {
                onReadStatusChange(BOOK, JANG, true);
                console.log('Notified parent component');
            }

            console.log(`Successfully marked chapter ${BOOK}:${JANG} as read`);

        } catch (error) {
            console.error('Error marking chapter as read:', error);
            throw error;
        }
    }, [BOOK, JANG, updateReadingTableCache, planData, markChapterAsRead, onReadStatusChange]);

    // 자동 다음 장 이동 함수
    const handleAutoNext = useCallback(() => {
        try {
            console.log(`Auto-navigating to next chapter from ${BOOK}:${JANG}`);

            // 광고 리로드
            setAdKey((prev) => prev + 1);

            // 다음 장으로 이동
            onPressNext(JANG);

            console.log('Successfully navigated to next chapter');

        } catch (error) {
            console.error('Error auto-navigating to next chapter:', error);
        }
    }, [BOOK, JANG, onPressNext]);

    const handlePressNext = (...args: any[]) => {
        setAdKey((prev) => prev + 1);
        onPressNext(...args);
    };

    const handlePressForward = (...args: any[]) => {
        setAdKey((prev) => prev + 1);
        onPressforward(...args);
    };

    // 디버깅용 상태 로깅
    useEffect(() => {
        console.log(`Current state - Book: ${BOOK}, Chapter: ${JANG}, AutoProgress: ${isAutoProgressEnabled}, Sound: ${sound}, Processing: ${isAutoProcessing}`);
    }, [BOOK, JANG, isAutoProgressEnabled, sound, isAutoProcessing]);

    return (
        <View style={[styles.container, style]}>
            {Platform.OS === "android" && (
                <View style={{ marginTop: 20 }}>
                    <BannerAdMain key={adKey} />
                </View>
            )}

            <FlatList
                contentInsetAdjustmentBehavior="always"
                ref={scrollRef}
                contentContainerStyle={[
                    styles.flexGrow,
                    contentContainerStyle,
                    { paddingTop: 30, paddingBottom: 30 },
                ]}
                scrollEventThrottle={200}
                showsVerticalScrollIndicator={false}
                showsHorizontalScrollIndicator={false}
                {...rest}
            />

            <ConectionPageBar
                onPressforward={handlePressForward}
                onPressNext={handlePressNext}
                isPlaying={isPlaying}
                setIsPlaying={setIsPlaying}
                autoPlay={autoPlay}
                setAutoPlay={setAutoPlay}
                onReadStatusChange={onReadStatusChange}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "white",
        position: "relative",
    },
    flexGrow: {
        flexGrow: 1,
    },
    flex: {
        flex: 1,
    },
});

export default ConectionContainerFlatList;