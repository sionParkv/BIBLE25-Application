import { useState, useEffect, useCallback, useRef } from 'react';
import { Toast } from 'react-native-toast-message/lib/src/Toast';
import { AppState } from 'react-native';
import { BiblePlanData, calculateMissedChapters, loadBiblePlanData, saveBiblePlanData, deleteBiblePlanData } from "./biblePlanUtils";
import {
    calculateProgress, ChapterReading,
    DailyReading,
    DETAILED_BIBLE_PLAN_TYPES,
    estimateCompletionDate,
    getDailyReading
} from "./biblePlanCalculator";
import { bibleSetting, defineSQL, fetchSql } from "./index";
import { defaultStorage } from "./mmkv";

interface ReadingStatus {
    book: number;
    chapter: number;
    date: string;
    isRead: boolean;
    type: 'today' | 'yesterday' | 'missed' | 'completed' | 'future';
}

// 🔥 readState를 매개변수로 받도록 수정
export const useBibleReading = (readState?: any) => {
    const [planData, setPlanData] = useState<BiblePlanData | null>(null);
    const [missedCount, setMissedCount] = useState(0);
    const [todayReading, setTodayReading] = useState<DailyReading | null>(null);
    const [yesterdayReading, setYesterdayReading] = useState<DailyReading | null>(null);
    const [progressInfo, setProgressInfo] = useState<any>(null);
    const [readingTableData, setReadingTableData] = useState<{ [key: string]: boolean }>({});
    const [refreshKey, setRefreshKey] = useState(0);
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
        } else {
            // planData가 없을 때 모든 상태 초기화
            setTodayReading(null);
            setYesterdayReading(null);
            setProgressInfo(null);
            setMissedCount(0);
            updateAppBadge(0);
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
        console.log(`앱 뱃지 업데이트: ${count}개 놓친 장`);
    }, []);

    // 놓친 장수 계산 및 뱃지 업데이트
    const updateMissedCountAndBadge = useCallback(() => {
        if (!planData) {
            setMissedCount(0);
            updateAppBadge(0);
            return;
        }

        const newMissedCount = calculateMissedChapters(planData);
        setMissedCount(newMissedCount);
        updateAppBadge(newMissedCount);
    }, [planData, updateAppBadge]);

    const loadPlan = useCallback(() => {
        try {
            const existingPlan = loadBiblePlanData();
            if (existingPlan) {
                console.log('기존 일독 계획 로드됨:', existingPlan.planName);
                setPlanData(existingPlan);
            } else {
                console.log('일독 계획 없음 - 상태 초기화');
                setPlanData(null);
                setMissedCount(0);
                updateAppBadge(0);
            }
        } catch (error) {
            console.error('일독 계획 로드 오류:', error);
            setPlanData(null);
            setMissedCount(0);
            updateAppBadge(0);
        }
    }, [updateAppBadge]);

    // 전체 reading_table 데이터를 한 번에 로드하는 함수
    const loadAllReadingTableData = useCallback(async () => {
        try {
            console.log('reading_table 전체 데이터 로드 시작');
            const selectAllSql = `SELECT book, jang, read FROM reading_table`;
            const results = await fetchSql(bibleSetting, selectAllSql, []);

            console.log('SQLite 조회 결과:', results);

            const readingData: { [key: string]: boolean } = {};

            if (Array.isArray(results)) {
                results.forEach((result: any) => {
                    const key = `${result.book}_${result.jang}`;
                    readingData[key] = result.read ? JSON.parse(result.read) : false;
                });
            } else if (results) {
                // 단일 결과인 경우
                const key = `${results.book}_${results.jang}`;
                readingData[key] = results.read ? JSON.parse(results.read) : false;
            }

            console.log('처리된 reading_table 데이터:', readingData);
            setReadingTableData(readingData);

            console.log('reading_table 데이터 로드 완료:', Object.keys(readingData).length, '개 항목');
            return readingData;
        } catch (error) {
            console.error('reading_table 전체 로드 오류:', error);
            setReadingTableData({});
            return {};
        }
    }, []);

    const updateTodayReading = () => {
        if (!planData) {
            setTodayReading(null);
            return;
        }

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
            console.log('오늘 읽기 계획 업데이트:', dailyReading?.chapters.length || 0, '장');
        } catch (error) {
            console.log('오늘 읽기 계획 로드 오류:', error);
            setTodayReading(null);
        }
    };

    // 어제 읽기 계획 업데이트
    const updateYesterdayReading = () => {
        if (!planData) {
            setYesterdayReading(null);
            return;
        }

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
            console.log('어제 읽기 계획 업데이트:', dailyReading?.chapters.length || 0, '장');
        } catch (error) {
            console.log('어제 읽기 계획 로드 오류:', error);
            setYesterdayReading(null);
        }
    };

    const updateProgressInfo = () => {
        if (!planData) {
            setProgressInfo(null);
            return;
        }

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
            setProgressInfo(null);
        }
    };

    // reading_table에서 읽기 상태 확인 (개별 조회)
    const loadReadingTableData = useCallback(async (book: number, chapter: number): Promise<boolean> => {
        try {
            const settingSelectSql = `${defineSQL(['read'], 'SELECT', 'reading_table', {
                WHERE: {BOOK: '?', JANG: '?'}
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

    // 🔥 수정된 isChapterReadSync 함수 - readState 확인 로직 추가
    const isChapterReadSync = useCallback((book: number, chapter: number): boolean => {
        const key = `${book}_${chapter}`;

        try {
            // 디버깅용 로그 (창세기 1장만)
            if (book === 1 && chapter === 1) {
                console.log('=== isChapterReadSync 디버깅 (창세기 1장) ===', {
                    key,
                    readingTableDataValue: readingTableData[key],
                    readingTableDataExists: key in readingTableData,
                    planDataExists: !!planData,
                    readStateLength: readState?.length || 0,
                    refreshKey
                });
            }

            // 1. 일독 계획이 있는 경우 - 일독 계획 데이터를 우선 확인
            if (planData) {
                const planRead = planData.readChapters.some(
                    r => r.book === book && r.chapter === chapter && r.isRead
                );

                if (book === 1 && chapter === 1) {
                    console.log('일독 계획에서 창세기 1장 확인:', planRead);
                }

                return planRead;
            }

            // 2. 일독 계획이 없는 경우

            // 2-1. reading_table 캐시 먼저 확인
            if (readingTableData[key] !== undefined) {
                if (book === 1 && chapter === 1) {
                    console.log('reading_table에서 창세기 1장 확인:', readingTableData[key]);
                }
                return readingTableData[key];
            }

            // 2-2. 🔥 readState에서 확인 (이 부분이 누락되어 있었음!)
            if (readState && Array.isArray(readState)) {
                const foundInReadState = readState.find(
                    (data: any) => data.book === book && data.jang === chapter
                );

                if (book === 1 && chapter === 1) {
                    console.log('readState에서 창세기 1장 확인:', !!foundInReadState);
                }

                return !!foundInReadState;
            }

            // 3. 기본값은 false
            if (book === 1 && chapter === 1) {
                console.log('창세기 1장 기본값 반환: false');
            }
            return false;
        } catch (error) {
            console.error('isChapterReadSync 오류:', error);
            return false;
        }
    }, [planData, readingTableData, refreshKey, readState]); // 🔥 readState를 의존성에 추가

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

    // 개선된 장 상태 확인 함수 (오늘/어제/놓친 장만 표시)
    const getChapterStatus = useCallback((book: number, chapter: number): 'today' | 'yesterday' | 'missed' | 'completed' | 'future' | 'normal' => {
        if (!planData) return 'normal';

        try {
            // 먼저 읽은 장인지 확인 (최우선)
            const isRead = isChapterReadSync(book, chapter);
            if (isRead) return 'completed';

            // 오늘 읽을 장인지 확인
            if (todayReading?.chapters.some(ch => ch.bookIndex === book && ch.chapter === chapter)) {
                return 'today';
            }

            // 어제 읽을 장인지 확인
            if (yesterdayReading?.chapters.some(ch => ch.bookIndex === book && ch.chapter === chapter)) {
                return 'yesterday';
            }

            // 정확한 일정 기반으로 놓친 장 판단
            const startDate = new Date(planData.startDate);
            const currentDate = new Date();
            const daysPassed = Math.floor((currentDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)) + 1;

            const chapterIndex = getChapterIndex(book, chapter, planData.planType);
            const expectedDay = Math.ceil(chapterIndex / planData.chaptersPerDay);

            // 이틀 전 이상에 읽어야 했던 장 = 놓친 장
            if (expectedDay < daysPassed - 1) {
                return 'missed';
            }

            // 미래에 읽을 장
            return 'future';
        } catch (error) {
            console.error('장 상태 확인 오류:', error);
            return 'normal';
        }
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

    // 어제 진도 확인 함수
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

    // 🆕 완전 초기화 함수 추가
    const resetAllData = useCallback(async () => {
        try {
            console.log('=== useBibleReading 완전 초기화 시작 ===');

            // 1. 로컬 상태 모두 초기화
            setPlanData(null);
            setMissedCount(0);
            setTodayReading(null);
            setYesterdayReading(null);
            setProgressInfo(null);
            setReadingTableData({});  // 중요: 빈 객체로 초기화

            // 2. 일독 계획 데이터 삭제
            deleteBiblePlanData();

            // 3. SQLite reading_table 완전 삭제 (먼저 실행)
            try {
                const deleteSql = `DELETE FROM reading_table`;
                await fetchSql(bibleSetting, deleteSql, []);
                console.log('SQLite reading_table 데이터 삭제 완료');

                // 삭제 확인
                const checkSql = `SELECT COUNT(*) as count FROM reading_table`;
                const result = await fetchSql(bibleSetting, checkSql, []);
                console.log('삭제 후 reading_table 행 수:', result?.count || 0);
            } catch (sqlError) {
                console.error('SQLite 삭제 오류:', sqlError);
            }

            // 4. MMKV에서 성경 관련 데이터 삭제
            try {
                const allKeys = defaultStorage.getAllKeys();
                console.log('삭제 전 MMKV 키들:', allKeys);

                allKeys.forEach(key => {
                    if (key.startsWith('bible_') ||
                        key.startsWith('reading_') ||
                        key.includes('plan') ||
                        key === 'calender') {
                        defaultStorage.delete(key);
                        console.log('MMKV 키 삭제:', key);
                    }
                });

                // 삭제 확인
                const remainingKeys = defaultStorage.getAllKeys();
                console.log('삭제 후 MMKV 키들:', remainingKeys);
            } catch (mmkvError) {
                console.error('MMKV 삭제 오류:', mmkvError);
            }

            // 5. 앱 뱃지 초기화
            updateAppBadge(0);

            // 6. refreshKey 업데이트 (리렌더링 강제)
            setRefreshKey(prev => {
                const newKey = prev + 1;
                console.log('refreshKey 업데이트:', prev, '->', newKey);
                return newKey;
            });

            // 7. 약간의 지연 후 데이터 다시 로드 (빈 상태 확인)
            setTimeout(async () => {
                await loadPlan();
                await loadAllReadingTableData();
                console.log('초기화 후 데이터 재로드 완료');
            }, 100);

            console.log('=== useBibleReading 완전 초기화 완료 ===');
            return true;
        } catch (error) {
            console.error('useBibleReading 초기화 오류:', error);
            return false;
        }
    }, [updateAppBadge, loadPlan, loadAllReadingTableData]);

    // 🆕 강제 새로고침 함수 추가
    const forceRefresh = useCallback(async () => {
        try {
            console.log('useBibleReading 강제 새로고침 시작');

            // 1. 데이터 다시 로드
            await loadPlan();
            await loadAllReadingTableData();

            // 2. 새로고침 키 업데이트
            setRefreshKey(prev => prev + 1);

            console.log('useBibleReading 강제 새로고침 완료');
        } catch (error) {
            console.error('강제 새로고침 오류:', error);
        }
    }, [loadPlan, loadAllReadingTableData]);

    return {
        planData,
        missedCount,
        todayReading,
        yesterdayReading,
        progressInfo,
        readingTableData,
        refreshKey, // 🆕 추가
        markChapterAsRead,
        markChapterAsUnread,
        isChapterReadSync,
        getChapterStatus,
        getTodayProgress,
        getYesterdayProgress,
        loadPlan,
        loadReadingTableData,
        loadAllReadingTableData, // 🆕 추가
        updateReadingTableCache,
        updateMissedCountAndBadge,
        resetAllData, // 🆕 추가
        forceRefresh // 🆕 추가
    };
};