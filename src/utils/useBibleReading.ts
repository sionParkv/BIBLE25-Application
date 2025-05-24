import { useState, useEffect, useCallback } from 'react';
import { defaultStorage } from '../../../utils/mmkv';
import {
    loadBiblePlanData,
    saveBiblePlanData,
    calculateMissedChapters,
    BiblePlanData
} from '../../../utils/biblePlanUtils';
import {
    DETAILED_BIBLE_PLAN_TYPES,
    getDailyReading,
    calculateProgress,
    estimateCompletionDate,
    type DailyReading
} from '../../../utils/biblePlanCalculator';
import { Toast } from 'react-native-toast-message/lib/src/Toast';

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

    useEffect(() => {
        loadPlan();
    }, []);

    useEffect(() => {
        if (planData) {
            updateTodayReading();
            updateProgressInfo();
        }
    }, [planData]);

    const loadPlan = () => {
        const existingPlan = loadBiblePlanData();
        if (existingPlan) {
            setPlanData(existingPlan);
            setMissedCount(calculateMissedChapters(existingPlan));
        }
    };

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

    const markChapterAsRead = useCallback((book: number, chapter: number) => {
        if (!planData) return false;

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

        // 성공 메시지
        Toast.show({
            type: 'success',
            text1: '읽기 완료',
            text2: `${getBookName(book)} ${chapter}장을 읽었습니다`,
            visibilityTime: 2000
        });

        return true;
    }, [planData]);

    const markChapterAsUnread = useCallback((book: number, chapter: number) => {
        if (!planData) return false;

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

        Toast.show({
            type: 'info',
            text1: '읽기 취소',
            text2: `${getBookName(book)} ${chapter}장 읽기를 취소했습니다`,
            visibilityTime: 2000
        });

        return true;
    }, [planData]);

    const isChapterRead = useCallback((book: number, chapter: number): boolean => {
        if (!planData) return false;
        return planData.readChapters.some(
            r => r.book === book && r.chapter === chapter && r.isRead
        );
    }, [planData]);

    const getChapterStatus = useCallback((book: number, chapter: number): 'today' | 'yesterday' | 'missed' | 'completed' | 'future' | 'normal' => {
        if (!planData) return 'normal';

        const isRead = isChapterRead(book, chapter);
        if (isRead) return 'completed';

        // 오늘 읽을 장인지 확인
        if (todayReading?.chapters.some(ch => ch.bookIndex === book && ch.chapter === chapter)) {
            return 'today';
        }

        // 정확한 일정 기반으로 상태 판단
        const startDate = new Date(planData.startDate);
        const currentDate = new Date();
        const daysPassed = Math.floor((currentDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)) + 1;

        // 간단한 로직으로 추정 (실제로는 dailySchedule을 사용해야 함)
        const chapterIndex = getChapterIndex(book, chapter, planData.planType);
        const expectedDay = Math.ceil(chapterIndex / planData.chaptersPerDay);

        if (expectedDay < daysPassed) {
            return 'missed';
        } else if (expectedDay === daysPassed - 1) {
            return 'yesterday';
        } else {
            return 'future';
        }
    }, [planData, todayReading, isChapterRead]);

    // 특정 책과 장의 전체 인덱스 계산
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
            isChapterRead(ch.bookIndex, ch.chapter)
        ).length;

        const remainingChapters = todayReading.chapters.filter(ch =>
            !isChapterRead(ch.bookIndex, ch.chapter)
        );

        return {
            totalChapters: todayReading.chapters.length,
            completedChapters,
            percentage: (completedChapters / todayReading.chapters.length) * 100,
            remainingChapters
        };
    }, [todayReading, isChapterRead]);

    return {
        planData,
        missedCount,
        todayReading,
        progressInfo,
        markChapterAsRead,
        markChapterAsUnread,
        isChapterRead,
        getChapterStatus,
        getTodayProgress,
        loadPlan
    };
};

// 책 번호를 책 이름으로 변환하는 헬퍼 함수
const getBookName = (bookIndex: number): string => {
    const bookNames: { [key: number]: string } = {
        1: '창세기', 2: '출애굽기', 3: '레위기', 4: '민수기', 5: '신명기',
        6: '여호수아', 7: '사사기', 8: '룻기', 9: '사무엘상', 10: '사무엘하',
        11: '열왕기상', 12: '열왕기하', 13: '역대상', 14: '역대하', 15: '에스라',
        16: '느헤미야', 17: '에스더', 18: '욥기', 19: '시편', 20: '잠언',
        21: '전도서', 22: '아가', 23: '이사야', 24: '예레미야', 25: '예레미야애가',
        26: '에스겔', 27: '다니엘', 28: '호세아', 29: '요엘', 30: '아모스',
        31: '오바댜', 32: '요나', 33: '미가', 34: '나훔', 35: '하박국',
        36: '스바냐', 37: '학개', 38: '스가랴', 39: '말라기',
        40: '마태복음', 41: '마가복음', 42: '누가복음', 43: '요한복음', 44: '사도행전',
        45: '로마서', 46: '고린도전서', 47: '고린도후서', 48: '갈라디아서', 49: '에베소서',
        50: '빌립보서', 51: '골로새서', 52: '데살로니가전서', 53: '데살로니가후서', 54: '디모데전서',
        55: '디모데후서', 56: '디도서', 57: '빌레몬서', 58: '히브리서', 59: '야고보서',
        60: '베드로전서', 61: '베드로후서', 62: '요한일서', 63: '요한이서', 64: '요한삼서',
        65: '유다서', 66: '요한계시록'
    };

    return bookNames[bookIndex] || `${bookIndex}번째 책`;
};