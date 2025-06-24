import { FlashList } from '@shopify/flash-list';
import { isEmpty } from 'lodash';
import { Center, Text } from 'native-base';
import { memo, useCallback, useEffect, useMemo, useState } from 'react';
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

    // 🔥 readState를 훅에 전달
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
    } = useBibleReading(readState); // readState 전달

    const [visibleChapters, setVisibleChapters] = useState<Set<string>>(new Set());

    // 표시할 장들 업데이트 (오늘 + 어제 못 읽은 장)
    const updateVisibleChapters = useCallback(() => {
        if (!planData) {
            setVisibleChapters(new Set());
            return;
        }

        try {
            const chaptersToShow = new Set<string>();

            // 오늘 읽을 장들 추가
            const todayProgress = getTodayProgress();
            if (todayProgress && todayProgress.remainingChapters) {
                todayProgress.remainingChapters.forEach(chapter => {
                    chaptersToShow.add(`${chapter.bookIndex}_${chapter.chapter}`);
                });
            }

            // 어제 못 읽은 장들 추가
            const yesterdayProgress = getYesterdayProgress();
            if (yesterdayProgress && yesterdayProgress.missedChapters) {
                yesterdayProgress.missedChapters.forEach(chapter => {
                    chaptersToShow.add(`${chapter.bookIndex}_${chapter.chapter}`);
                });
            }

            setVisibleChapters(chaptersToShow);
            console.log('OldTestament - 표시할 장들 업데이트:', chaptersToShow.size, '개');
        } catch (error) {
            console.error('표시할 장 업데이트 오류:', error);
            setVisibleChapters(new Set());
        }
    }, [planData, getTodayProgress, getYesterdayProgress]);

    // 컴포넌트가 포커스될 때마다 데이터 새로고침
    useEffect(() => {
        const unsubscribe = navigation.addListener('focus', () => {
            console.log('=== OldTestament 포커스 이벤트 ===');
            forceRefresh();
            setTimeout(() => {
                updateVisibleChapters();
            }, 300);
        });

        return unsubscribe;
    }, [navigation, forceRefresh, updateVisibleChapters]);

    // readState가 변경될 때마다 즉시 새로고침
    useEffect(() => {
        console.log('=== OldTestament readState 변경 감지 ===', readState?.length || 0);
        updateVisibleChapters();
    }, [readState, updateVisibleChapters]);

    // planData가 변경될 때마다 즉시 새로고침
    useEffect(() => {
        console.log('=== OldTestament planData 변경 감지 ===', planData ? planData.planName : '없음');
        updateVisibleChapters();
    }, [planData, updateVisibleChapters]);

    // refreshKey 변경 감지
    useEffect(() => {
        console.log('=== OldTestament refreshKey 변경 감지 ===', refreshKey);
        updateVisibleChapters();
    }, [refreshKey, updateVisibleChapters]);

    // readingTableData 변경 감지 추가
    useEffect(() => {
        console.log('=== OldTestament readingTableData 변경 감지 ===', Object.keys(readingTableData).length, '개 항목');
    }, [readingTableData]);

    const getChapterStyle = useCallback((book: number, chapter: number) => {
        // 기본 스타일 (테두리만)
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
            // 일독 계획이 없는 경우 - 모든 장을 검정색으로 표시
            if (!planData) {
                return {
                    ...baseStyle,
                    color: "#000000", // 일독 계획이 없으면 모두 검정색
                    showExclamation: false
                };
            }

            // 일독 계획이 있는 경우
            const isRead = isChapterReadSync(book, chapter);
            const status = getChapterStatus(book, chapter);

            // 1. 읽은 장은 초록색 (최우선)
            if (isRead) {
                return {
                    ...baseStyle,
                    color: '#4CAF50', // 초록색
                    showExclamation: false
                };
            }

            // 2. 오늘 읽을 장은 빨간색
            if (status === 'today') {
                return {
                    ...baseStyle,
                    color: '#F44336', // 빨간색
                    showExclamation: false
                };
            }

            // 3. 어제 읽어야 했던 장은 파란색
            if (status === 'yesterday') {
                return {
                    ...baseStyle,
                    color: '#2196F3', // 파란색
                    showExclamation: false
                };
            }

            // 4. 놓친 장(2일 이상 전)은 검정색 + 느낌표
            if (status === 'missed') {
                return {
                    ...baseStyle,
                    color: '#000000', // 검정색
                    showExclamation: true // 느낌표 표시
                };
            }

            // 5. 나머지 (미래 장 등)는 검정색
            return {
                ...baseStyle,
                color: "#000000", // 검정색
                showExclamation: false
            };
        } catch (error) {
            console.error('장 스타일 계산 오류:', error);
            return {
                ...baseStyle,
                color: "#000000",
                showExclamation: false
            };
        }
    }, [planData, isChapterReadSync, getChapterStatus, refreshKey]);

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
                                    isRead = isChapterReadSync(book, chapter);
                                    status = getChapterStatus(book, chapter);
                                } else {
                                    // 일독 계획이 없을 때는 읽음 상태 체크하지 않고 모두 검정색
                                    isRead = false;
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
                                                fontWeight: status === 'today' ? 'bold' : 'normal'
                                            }}
                                        >
                                            {chapter}
                                        </Text>
                                    </View>
                                </TouchableOpacity>
                            );
                        })}
                    </View>
                </View>
            );
        },
        [getChapterStyle, isChapterReadSync, getChapterStatus, planData, onNavigate, visibleChapters, refreshKey, readState]
    );

    // 데이터 메모이제이션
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