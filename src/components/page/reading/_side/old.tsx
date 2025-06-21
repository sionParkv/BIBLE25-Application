// 디버깅이 강화된 OldTestament 컴포넌트

import { FlashList } from '@shopify/flash-list';
import { isEmpty } from 'lodash';
import { Center, Text } from 'native-base';
import {memo, useCallback, useEffect, useMemo, useState} from 'react';
import { TouchableOpacity, View } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useBaseStyle, useNativeNavigation } from '../../../../hooks';
import { OldBibleStep } from '../../../../utils/define';
import { defaultStorage } from '../../../../utils/mmkv';
import { useBibleReading } from "../../../../utils/useBibleReading";

interface Props {
    readState: any;
    menuIndex: number;
    filterBooks?: number[];
}

function OldTestament({ readState, menuIndex, filterBooks }: Props) {
    const { color } = useBaseStyle();
    const { navigation } = useNativeNavigation();

    const {
        planData,
        isChapterReadSync,
        getChapterStatus,
        loadPlan,
        loadAllReadingTableData,
        getTodayProgress,
        getYesterdayProgress,
        refreshKey,
        forceRefresh,
        readingTableData
    } = useBibleReading(readState);

    const [visibleChapters, setVisibleChapters] = useState<Set<string>>(new Set());
    const [debugInfo, setDebugInfo] = useState<string>('');

    // 디버깅용 상태 로그
    useEffect(() => {
        const info = `
planData: ${planData ? planData.planName : '없음'}
refreshKey: ${refreshKey}
readState 길이: ${readState?.length || 0}
readingTableData 키 개수: ${Object.keys(readingTableData).length}
창세기1장 readingTable: ${readingTableData['1_1'] ?? 'undefined'}
창세기1장 readState: ${readState?.find((d: any) => d.book === 1 && d.jang === 1) ? '있음' : '없음'}
창세기1장 isChapterReadSync: ${isChapterReadSync(1, 1)}
`;
        setDebugInfo(info);
        console.log('=== Testament 상태 ===', info);
    }, [planData, refreshKey, readState, readingTableData, isChapterReadSync]);


    // 표시할 장들 업데이트
    const updateVisibleChapters = useCallback(() => {
        if (!planData) {
            setVisibleChapters(new Set());
            return;
        }

        try {
            const chaptersToShow = new Set<string>();

            const todayProgress = getTodayProgress();
            if (todayProgress && todayProgress.remainingChapters) {
                todayProgress.remainingChapters.forEach(chapter => {
                    chaptersToShow.add(`${chapter.bookIndex}_${chapter.chapter}`);
                });
            }

            const yesterdayProgress = getYesterdayProgress();
            if (yesterdayProgress && yesterdayProgress.missedChapters) {
                yesterdayProgress.missedChapters.forEach(chapter => {
                    chaptersToShow.add(`${chapter.bookIndex}_${chapter.chapter}`);
                });
            }

            setVisibleChapters(chaptersToShow);
            console.log('표시할 장들 업데이트:', chaptersToShow.size, '개');
        } catch (error) {
            console.error('표시할 장 업데이트 오류:', error);
            setVisibleChapters(new Set());
        }
    }, [planData, getTodayProgress, getYesterdayProgress]);

    // 컴포넌트가 포커스될 때마다 데이터 새로고침
    useEffect(() => {
        const unsubscribe = navigation.addListener('focus', () => {
            console.log('=== Testament 포커스 이벤트 ===');
            forceRefresh();
            setTimeout(() => {
                updateVisibleChapters();
            }, 300);
        });

        return unsubscribe;
    }, [navigation, forceRefresh, updateVisibleChapters]);

    // readState 변경 감지
    useEffect(() => {
        console.log('=== readState 변경 감지 ===', readState?.length || 0);
        updateVisibleChapters();
    }, [readState, updateVisibleChapters]);

    // planData 변경 감지
    useEffect(() => {
        console.log('=== planData 변경 감지 ===', planData ? planData.planName : '없음');
        updateVisibleChapters();
    }, [planData, updateVisibleChapters]);

    // refreshKey 변경 감지
    useEffect(() => {
        console.log('=== refreshKey 변경 감지 ===', refreshKey);
        updateVisibleChapters();
    }, [refreshKey, updateVisibleChapters]);

    // readingTableData 변경 감지 추가
    useEffect(() => {
        console.log('=== readingTableData 변경 감지 ===', Object.keys(readingTableData).length, '개 항목');
        // readingTableData가 변경되면 UI 업데이트 필요
    }, [readingTableData]);

    const getChapterStyle = useCallback((book: number, chapter: number) => {
        const baseStyle = {
            borderRadius: 17.5,
            width: 35,
            height: 35,
            justifyContent: 'center' as const,
            alignItems: 'center' as const,
            borderWidth: 1,
            borderColor: "#E0E0E0",
            backgroundColor: 'transparent',
        };

        try {
            // 창세기 1장 특별 디버깅
            if (!planData) {
                const isRead = isChapterReadSync(book, chapter);

                // 창세기 1장 특별 처리 - 강제로 검은색 적용
                if (book === 1 && chapter === 1) {
                    console.log('=== 창세기 1장 강제 검은색 적용 ===', {
                        isRead,
                        '원래 적용될 색상': isRead ? color.bible : color.black,
                        '강제 적용 색상': '#000000'
                    });

                    return {
                        ...baseStyle,
                        color: '#000000', // 강제로 검은색 적용
                    };
                }

                return {
                    ...baseStyle,
                    color: '#000000',
                };
            }

            // 일독 계획이 있는 경우의 로직...
            const chapterKey = `${book}_${chapter}`;
            const isVisible = visibleChapters.has(chapterKey);

            if (!isVisible) {
                const isRead = isChapterReadSync(book, chapter);
                return {
                    ...baseStyle,
                    color: isRead ? '#4CAF50' : "#000000",
                };
            }

            const isRead = isChapterReadSync(book, chapter);
            const status = getChapterStatus(book, chapter);

            if (isRead) {
                return {
                    ...baseStyle,
                    color: '#4CAF50',
                };
            }

            switch (status) {
                case 'today':
                    return {
                        ...baseStyle,
                        color: '#F44336',
                    };
                case 'yesterday':
                    return {
                        ...baseStyle,
                        color: '#2196F3',
                    };
                case 'missed':
                    return {
                        ...baseStyle,
                        color: '#333333',
                    };
                default:
                    return {
                        ...baseStyle,
                        color: "#000000",
                    };
            }
        } catch (error) {
            console.error('장 스타일 계산 오류:', error);
            return {
                ...baseStyle,
                color: "#000000",
            };
        }
    }, [planData, isChapterReadSync, getChapterStatus, color, visibleChapters, refreshKey, readState, readingTableData]);

    const onNavigate = useCallback((book: number, chapter: number) => {
        try {
            defaultStorage.set('bible_book_connec', book);
            defaultStorage.set('bible_jang_connec', chapter);

            navigation.navigate(
                'BibleConectionScreen',
                menuIndex === 1 ? { sound: true } : { show: true }
            );
        } catch (error) {
            console.error('화면 이동 오류:', error);
        }
    }, [navigation, menuIndex]);

    const RenderItems = useCallback(
        ({ book, title, length }: { book: number; title: string; length: number }) => {
            return (
                <View key={`${book}-${refreshKey}`}>
                    <Center>
                        <Text
                            fontSize={'18px'}
                            fontWeight={'bold'}
                            marginTop={5}
                            marginBottom={5}
                        >
                            {title}
                        </Text>
                    </Center>
                    {/* 디버깅 정보 표시 (개발용 - 창세기만) */}
                    {book === 1 && __DEV__ && (
                        <Text style={{ fontSize: 10, color: 'red', textAlign: 'center', marginBottom: 5 }}>
                            디버그: {debugInfo.split('\n')[3]} | {debugInfo.split('\n')[4]}
                        </Text>
                    )}
                    <View
                        style={{
                            flexDirection: 'row',
                            flexWrap: 'wrap',
                            width: '100%',
                            padding: 12,
                            justifyContent: 'center'
                        }}
                    >
                        {Array.from({ length }).map((_, index) => {
                            const chapter = index + 1;
                            const chapterKey = `${book}_${chapter}`;

                            let isVisible = true;
                            let isRead = false;
                            let status = 'normal';

                            try {
                                if (planData) {
                                    isVisible = visibleChapters.has(chapterKey);
                                    isRead = isChapterReadSync(book, chapter);
                                    status = getChapterStatus(book, chapter);
                                } else {
                                    isRead = !isEmpty(readState) && readState?.find(
                                        (data: any) => data.book === book && data.jang === chapter
                                    );
                                }
                            } catch (error) {
                                console.error('장 상태 확인 오류:', error);
                            }

                            const styleProps = getChapterStyle(book, chapter);

                            return (
                                <TouchableOpacity
                                    key={`${book}-${chapter}-${refreshKey}-${readState?.length || 0}`}
                                    activeOpacity={0.7}
                                    style={{
                                        margin: 2,
                                        position: 'relative'
                                    }}
                                    onPress={() => onNavigate(book, chapter)}
                                >
                                    <View style={styleProps}>
                                        <Text
                                            textAlign={'center'}
                                            style={{
                                                color: styleProps.color,
                                                fontSize: 14,
                                                fontWeight: (status === 'today' && isVisible) ? 'bold' : 'normal'
                                            }}
                                        >
                                            {chapter}
                                        </Text>
                                    </View>
                                    {status === 'missed' && !isRead && isVisible && (
                                        <View
                                            style={{
                                                position: 'absolute',
                                                top: -3,
                                                right: -3,
                                                backgroundColor: '#F44336',
                                                borderRadius: 8,
                                                width: 16,
                                                height: 16,
                                                justifyContent: 'center',
                                                alignItems: 'center'
                                            }}
                                        >
                                            <Icon
                                                name="priority-high"
                                                size={10}
                                                color="white"
                                            />
                                        </View>
                                    )}
                                </TouchableOpacity>
                            );
                        })}
                    </View>
                </View>
            );
        },
        [getChapterStyle, isChapterReadSync, getChapterStatus, planData, onNavigate, visibleChapters, refreshKey, readState, debugInfo]
    );

    const filteredData = useMemo(() => {
        return filterBooks
            ? OldBibleStep.filter(book => filterBooks.includes(book.index))
            : OldBibleStep;
    }, [filterBooks]);

    return (
        <FlashList
            renderItem={({ item }) => {
                return (
                    <RenderItems
                        book={item.index}
                        length={item.count}
                        title={item.name}
                    />
                );
            }}
            showsHorizontalScrollIndicator={true}
            estimatedItemSize={66}
            data={filteredData}
            extraData={`${refreshKey}-${planData?.id || 'no-plan'}-${readState?.length || 0}-${visibleChapters.size}-${Object.keys(readingTableData).length}`}
            keyExtractor={(item, index) => `${item.index}-${refreshKey}-${readState?.length || 0}-${index}`}
        />
    );
}

export default memo(OldTestament);