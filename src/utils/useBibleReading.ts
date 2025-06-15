import { useState, useEffect, useCallback, useRef } from 'react';
import { Toast } from 'react-native-toast-message/lib/src/Toast';
import { AppState } from 'react-native';
import { BiblePlanData, calculateMissedChapters, loadBiblePlanData, saveBiblePlanData } from "./biblePlanUtils";
import {
    calculateProgress, ChapterReading,
    DailyReading,
    DETAILED_BIBLE_PLAN_TYPES,
    estimateCompletionDate,
    getDailyReading
} from "./biblePlanCalculator";
import { bibleSetting, defineSQL, fetchSql } from "./index";

interface ReadingStatus {
    book: number;
    chapter: number;
    date: string;
    isRead: boolean;
    type: 'today' | 'yesterday' | 'missed' | 'completed' | 'future';
}

export const useBibleReading = () => {
    const [planData, setPlanData] = useState<BiblePlanData | null>(null);
    const [missedCount, setMissedCount] = useState(0);
    const [todayReading, setTodayReading] = useState<DailyReading | null>(null);
    const [yesterdayReading, setYesterdayReading] = useState<DailyReading | null>(null);
    const [progressInfo, setProgressInfo] = useState<any>(null);
    const [readingTableData, setReadingTableData] = useState<{[key: string]: boolean}>({});
    const appStateRef = useRef(AppState.currentState);

    useEffect(() => {
        loadPlan();

        // 앱 상태 변경 리스너 등록
        const subscription = AppState.addEventListener('change', handleAppStateChange);

        return () => {
            subscription?.remove();
        };
    }, []);

    useEffect(() => {
        if (planData) {
            updateTodayReading();
            updateYesterdayReading();
            updateProgressInfo();
            updateMissedCountAndBadge();
        }
    }, [planData]);

    // 앱 상태 변경 처리
    const handleAppStateChange = (nextAppState: string) => {
        if (appStateRef.current.match(/inactive|background/) && nextAppState === 'active') {
            // 앱이 백그라운드에서 포그라운드로 돌아올 때
            if (planData) {
                updateMissedCountAndBadge();
            }
        }
        appStateRef.current = nextAppState;
    };

    // 앱 뱃지 업데이트 (Android 전용)
    const updateAppBadge = useCallback((count: number) => {
        // Android 뱃지 업데이트
        // react-native-badge 라이브러리 사용시:
        // import { ShortcutBadger } from 'react-native-badge';
        // ShortcutBadger.applyCount(count);

        // 또는 네이티브 모듈 직접 호출
        // NativeModules.BadgeModule?.setBadgeCount(count);

        console.log(`앱 뱃지 업데이트: ${count}개 놓친 장`);
    }, []);

    // 놓친 장수 계산 및 뱃지 업데이트
    const updateMissedCountAndBadge = useCallback(() => {
        if (!planData) return;

        const newMissedCount = calculateMissedChapters(planData);
        setMissedCount(newMissedCount);
        updateAppBadge(newMissedCount);
    }, [planData, updateAppBadge]);

    const loadPlan = useCallback(() => {
        const existingPlan = loadBiblePlanData();
        if (existingPlan) {
            setPlanData(existingPlan);
        } else {
            setPlanData(null);
            setMissedCount(0);
            updateAppBadge(0);
        }
    }, [updateAppBadge]);

    const updateTodayReading = () => {
        if (!planData) return;

        try {
            const startDate = new Date(planData.startDate);
            const currentDate = new Date();

            const dailyReading = getDailyReading(
                planData.planType,
                startDate,
                currentDate,
                planData.chaptersPerDay
            );

            setTodayReading(dailyReading);
        } catch (error) {
            console.log('오늘 읽기 계획 로드 오류:', error);
        }
    };

    // 어제 읽기 계획 업데이트 추가
    const updateYesterdayReading = () => {
        if (!planData) return;

        try {
            const startDate = new Date(planData.startDate);
            const currentDate = new Date();

            // 어제 날짜로 설정
            const yesterdayDate = new Date(currentDate);
            yesterdayDate.setDate(yesterdayDate.getDate() - 1);

            // 시작일보다 이전이면 어제 읽기 없음
            if (yesterdayDate < startDate) {
                setYesterdayReading(null);
                return;
            }

            const dailyReading = getDailyReading(
                planData.planType,
                startDate,
                yesterdayDate,
                planData.chaptersPerDay
            );

            setYesterdayReading(dailyReading);
        } catch (error) {
            console.log('어제 읽기 계획 로드 오류:', error);
            setYesterdayReading(null);
        }
    };

    const updateProgressInfo = () => {
        if (!planData) return;

        try {
            const startDate = new Date(planData.startDate);
            const currentDate = new Date();

            const progress = calculateProgress(
                planData.planType,
                startDate,
                currentDate,
                planData.readChapters
            );

            const estimatedCompletion = estimateCompletionDate(
                planData.planType,
                startDate,
                currentDate,
                planData.readChapters
            );

            setProgressInfo({
                ...progress,
                estimatedCompletion: estimatedCompletion.toLocaleDateString()
            });
        } catch (error) {
            console.log('진도 계산 오류:', error);
        }
    };

    // reading_table에서 읽기 상태 확인
    const loadReadingTableData = useCallback(async (book: number, chapter: number): Promise<boolean> => {
        try {
            const settingSelectSql = `${defineSQL(['read'], 'SELECT', 'reading_table', {
                WHERE: { BOOK: '?', JANG: '?' }
            })}`;

            const result = await fetchSql(bibleSetting, settingSelectSql, [book, chapter], 0);
            const isRead = result ? JSON.parse(result.read) : false;

            // 캐시에 저장
            setReadingTableData(prev => ({
                ...prev,
                [`${book}_${chapter}`]: isRead
            }));

            return isRead;
        } catch (error) {
            console.log('reading_table 조회 오류:', error);
            return false;
        }
    }, []);

    // 동기 버전의 isChapterRead (UI용)
    const isChapterReadSync = useCallback((book: number, chapter: number): boolean => {
        const key = `${book}_${chapter}`;

        // 1. 먼저 reading_table 캐시에서 확인
        if (readingTableData[key] !== undefined) {
            return readingTableData[key];
        }

        // 2. 일독 계획이 있으면 일독 계획에서 확인
        if (planData) {
            const planRead = planData.readChapters.some(
                r => r.book === book && r.chapter === chapter && r.isRead
            );
            return planRead;
        }

        // 3. 기본값은 false
        return false;
    }, [planData, readingTableData]);

    const markChapterAsRead = useCallback(async (book: number, chapter: number) => {
        if (!planData) return false;

        try {
            const updatedReadChapters = [...planData.readChapters];
            const existingIndex = updatedReadChapters.findIndex(
                r => r.book === book && r.chapter === chapter
            );

            const readEntry: ReadingStatus = {
                book,
                chapter,
                date: new Date().toISOString(),
                isRead: true,
                type: 'completed'
            };

            if (existingIndex >= 0) {
                updatedReadChapters[existingIndex] = readEntry;
            } else {
                updatedReadChapters.push(readEntry);
            }

            const updatedPlanData = {
                ...planData,
                readChapters: updatedReadChapters
            };

            setPlanData(updatedPlanData);
            saveBiblePlanData(updatedPlanData);

            // 놓친 장수 재계산 및 뱃지 업데이트
            const newMissedCount = calculateMissedChapters(updatedPlanData);
            setMissedCount(newMissedCount);
            updateAppBadge(newMissedCount);

            return true;
        } catch (error) {
            console.log('장 읽기 표시 오류:', error);
            return false;
        }
    }, [planData, updateAppBadge]);

    const markChapterAsUnread = useCallback(async (book: number, chapter: number) => {
        if (!planData) return false;

        try {
            const updatedReadChapters = planData.readChapters.filter(
                r => !(r.book === book && r.chapter === chapter)
            );

            const updatedPlanData = {
                ...planData,
                readChapters: updatedReadChapters
            };

            setPlanData(updatedPlanData);
            saveBiblePlanData(updatedPlanData);

            // 놓친 장수 재계산 및 뱃지 업데이트
            const newMissedCount = calculateMissedChapters(updatedPlanData);
            setMissedCount(newMissedCount);
            updateAppBadge(newMissedCount);

            return true;
        } catch (error) {
            console.log('장 읽기 취소 오류:', error);
            return false;
        }
    }, [planData, updateAppBadge]);

    // 개선된 장 상태 확인 함수 (4일차 예시 요구사항 반영)
    const getChapterStatus = useCallback((book: number, chapter: number): 'today' | 'yesterday' | 'missed' | 'completed' | 'future' | 'normal' => {
        if (!planData) return 'normal';

        // 먼저 읽은 장인지 확인 (최우선)
        const isRead = isChapterReadSync(book, chapter);
        if (isRead) return 'completed';

        // 오늘 읽을 장인지 확인 (빨간색, 고정 3개)
        if (todayReading?.chapters.some(ch => ch.bookIndex === book && ch.chapter === chapter)) {
            return 'today';
        }

        // 어제 읽을 장인지 확인 (파란색, 고정 3개)
        if (yesterdayReading?.chapters.some(ch => ch.bookIndex === book && ch.chapter === chapter)) {
            return 'yesterday';
        }

        // 정확한 일정 기반으로 놓친 장 판단
        const startDate = new Date(planData.startDate);
        const currentDate = new Date();
        const daysPassed = Math.floor((currentDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)) + 1;

        const chapterIndex = getChapterIndex(book, chapter, planData.planType);
        const expectedDay = Math.ceil(chapterIndex / planData.chaptersPerDay);

        // 이틀 전 이상에 읽어야 했던 장 = 놓친 장 (검정 테두리 + 느낌표)
        if (expectedDay < daysPassed - 1) {
            return 'missed';
        }

        // 미래에 읽을 장
        return 'future';
    }, [planData, todayReading, yesterdayReading, isChapterReadSync]);

    const getChapterIndex = (targetBook: number, targetChapter: number, planType: string): number => {
        const planTypeDetail = DETAILED_BIBLE_PLAN_TYPES.find(type => type.id === planType);
        if (!planTypeDetail) return 0;

        let index = 0;
        for (const book of planTypeDetail.books) {
            if (book.index === targetBook) {
                return index + targetChapter;
            }
            index += book.chapters;
        }
        return index;
    };

    const getTodayProgress = useCallback((): {
        totalChapters: number;
        completedChapters: number;
        percentage: number;
        remainingChapters: ChapterReading[];
    } => {
        if (!todayReading) {
            return {
                totalChapters: 0,
                completedChapters: 0,
                percentage: 0,
                remainingChapters: []
            };
        }

        const completedChapters = todayReading.chapters.filter(ch =>
            isChapterReadSync(ch.bookIndex, ch.chapter)
        ).length;

        const remainingChapters = todayReading.chapters.filter(ch =>
            !isChapterReadSync(ch.bookIndex, ch.chapter)
        );

        return {
            totalChapters: todayReading.chapters.length,
            completedChapters,
            percentage: (completedChapters / todayReading.chapters.length) * 100,
            remainingChapters
        };
    }, [todayReading, isChapterReadSync]);

    // 어제 진도 확인 함수 추가
    const getYesterdayProgress = useCallback((): {
        totalChapters: number;
        completedChapters: number;
        percentage: number;
        missedChapters: ChapterReading[];
    } => {
        if (!yesterdayReading) {
            return {
                totalChapters: 0,
                completedChapters: 0,
                percentage: 0,
                missedChapters: []
            };
        }

        const completedChapters = yesterdayReading.chapters.filter(ch =>
            isChapterReadSync(ch.bookIndex, ch.chapter)
        ).length;

        const missedChapters = yesterdayReading.chapters.filter(ch =>
            !isChapterReadSync(ch.bookIndex, ch.chapter)
        );

        return {
            totalChapters: yesterdayReading.chapters.length,
            completedChapters,
            percentage: (completedChapters / yesterdayReading.chapters.length) * 100,
            missedChapters
        };
    }, [yesterdayReading, isChapterReadSync]);

    // reading_table 상태 업데이트 함수
    const updateReadingTableCache = useCallback((book: number, chapter: number, isRead: boolean) => {
        const key = `${book}_${chapter}`;
        setReadingTableData(prev => ({
            ...prev,
            [key]: isRead
        }));
    }, []);

    return {
        planData,
        missedCount,
        todayReading,
        yesterdayReading, // 추가
        progressInfo,
        markChapterAsRead,
        markChapterAsUnread,
        isChapterReadSync,
        getChapterStatus,
        getTodayProgress,
        getYesterdayProgress, // 추가
        loadPlan,
        loadReadingTableData,
        updateReadingTableCache,
        updateMissedCountAndBadge // 추가
    };
};