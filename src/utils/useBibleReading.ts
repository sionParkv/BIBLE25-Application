import { useState, useEffect, useCallback } from 'react';
import { Toast } from 'react-native-toast-message/lib/src/Toast';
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
    const [progressInfo, setProgressInfo] = useState<any>(null);
    const [readingTableData, setReadingTableData] = useState<{[key: string]: boolean}>({});

    useEffect(() => {
        loadPlan();
    }, []);

    useEffect(() => {
        if (planData) {
            updateTodayReading();
            updateProgressInfo();
        }
    }, [planData]);

    const loadPlan = useCallback(() => {
        const existingPlan = loadBiblePlanData();
        if (existingPlan) {
            setPlanData(existingPlan);
            setMissedCount(calculateMissedChapters(existingPlan));
        } else {
            // 일독 계획이 없는 경우
            setPlanData(null);
        }
    }, []);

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

    // 동기 버전의 isChapterRead (UI용) - 수정됨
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
            setMissedCount(calculateMissedChapters(updatedPlanData));

            return true;
        } catch (error) {
            console.log('장 읽기 표시 오류:', error);
            return false;
        }
    }, [planData]);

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
            setMissedCount(calculateMissedChapters(updatedPlanData));

            return true;
        } catch (error) {
            console.log('장 읽기 취소 오류:', error);
            return false;
        }
    }, [planData]);

    const getChapterStatus = useCallback((book: number, chapter: number): 'today' | 'yesterday' | 'missed' | 'completed' | 'future' | 'normal' => {
        if (!planData) return 'normal';

        const isRead = isChapterReadSync(book, chapter);
        if (isRead) return 'completed';

        // 오늘 읽을 장인지 확인
        if (todayReading?.chapters.some(ch => ch.bookIndex === book && ch.chapter === chapter)) {
            return 'today';
        }

        // 정확한 일정 기반으로 상태 판단
        const startDate = new Date(planData.startDate);
        const currentDate = new Date();
        const daysPassed = Math.floor((currentDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)) + 1;

        const chapterIndex = getChapterIndex(book, chapter, planData.planType);
        const expectedDay = Math.ceil(chapterIndex / planData.chaptersPerDay);

        if (expectedDay < daysPassed) {
            return 'missed';
        } else if (expectedDay === daysPassed - 1) {
            return 'yesterday';
        } else {
            return 'future';
        }
    }, [planData, todayReading, isChapterReadSync]);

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
        progressInfo,
        markChapterAsRead,
        markChapterAsUnread,
        isChapterReadSync,
        getChapterStatus,
        getTodayProgress,
        loadPlan,
        loadReadingTableData,
        updateReadingTableCache
    };
};