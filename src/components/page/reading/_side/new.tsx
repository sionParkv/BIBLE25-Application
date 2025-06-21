import { FlashList } from '@shopify/flash-list';
import { isEmpty } from 'lodash';
import { Center, Text } from 'native-base';
import { memo, useCallback, useEffect, useState, useMemo } from 'react';
import { TouchableOpacity, View } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useBaseStyle, useNativeNavigation } from '../../../../hooks';
import { NewBibleStep } from '../../../../utils/define';
import { defaultStorage } from '../../../../utils/mmkv';
import { useBibleReading } from "../../../../utils/useBibleReading";

interface Props {
    readState: any;
    menuIndex: number;
}

function NewTestament({ readState, menuIndex }: Props) {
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
            console.log('NewTestament - 표시할 장들 업데이트:', chaptersToShow.size, '개');
        } catch (error) {
            console.error('표시할 장 업데이트 오류:', error);
            setVisibleChapters(new Set());
        }
    }, [planData, getTodayProgress, getYesterdayProgress]);

    // 컴포넌트가 포커스될 때마다 데이터 새로고침
    useEffect(() => {
        const unsubscribe = navigation.addListener('focus', () => {
            console.log('=== NewTestament 포커스 이벤트 ===');
            forceRefresh();
            setTimeout(() => {
                updateVisibleChapters();
            }, 300);
        });

        return unsubscribe;
    }, [navigation, forceRefresh, updateVisibleChapters]);

    // readState가 변경될 때마다 즉시 새로고침
    useEffect(() => {
        console.log('=== NewTestament readState 변경 감지 ===', readState?.length || 0);
        updateVisibleChapters();
    }, [readState, updateVisibleChapters]);

    // planData가 변경될 때마다 즉시 새로고침
    useEffect(() => {
        console.log('=== NewTestament planData 변경 감지 ===', planData ? planData.planName : '없음');
        updateVisibleChapters();
    }, [planData, updateVisibleChapters]);

    // refreshKey 변경 감지
    useEffect(() => {
        console.log('=== NewTestament refreshKey 변경 감지 ===', refreshKey);
        updateVisibleChapters();
    }, [refreshKey, updateVisibleChapters]);

    // readingTableData 변경 감지 추가
    useEffect(() => {
        console.log('=== NewTestament readingTableData 변경 감지 ===', Object.keys(readingTableData).length, '개 항목');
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
            // 일독 계획이 없는 경우 - 🔥 isChapterReadSync 사용 (readState 포함)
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

            // 일독 계획이 있는 경우
            const chapterKey = `${book}_${chapter}`;
            const isVisible = visibleChapters.has(chapterKey);

            // 표시되지 않는 장은 기본 스타일
            if (!isVisible) {
                const isRead = isChapterReadSync(book, chapter);
                return {
                    ...baseStyle,
                    color: isRead ? '#4CAF50' : "#000000", // 읽은 장은 초록색, 안 읽은 장은 검은색
                };
            }

            // 표시되는 장들의 상태별 스타일
            const isRead = isChapterReadSync(book, chapter);
            const status = getChapterStatus(book, chapter);

            if (isRead) {
                // 읽은 장 - 초록색 글자
                return {
                    ...baseStyle,
                    color: '#4CAF50',
                };
            }

            switch (status) {
                case 'today':
                    // 오늘 읽을 장 - 빨간색 글자
                    return {
                        ...baseStyle,
                        color: '#F44336',
                    };

                case 'yesterday':
                    // 어제 읽을 장 - 파란색 글자
                    return {
                        ...baseStyle,
                        color: '#2196F3',
                    };

                case 'missed':
                    // 이전에 못 읽은 장 - 검은색 글자 (느낌표 아이콘 별도 표시)
                    return {
                        ...baseStyle,
                        color: '#333333',
                    };

                default:
                    // 기타 (미래 장) - 검은색 글자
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
    }, [planData, isChapterReadSync, getChapterStatus, color, visibleChapters, refreshKey, readingTableData]);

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
                                    isVisible = visibleChapters.has(chapterKey);
                                    isRead = isChapterReadSync(book, chapter);
                                    status = getChapterStatus(book, chapter);
                                } else {
                                    // 🔥 일독 계획이 없을 때도 isChapterReadSync 사용
                                    isRead = isChapterReadSync(book, chapter);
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
                                    {/* 이전에 못 읽은 장 - 느낌표 아이콘 표시 */}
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
        [getChapterStyle, isChapterReadSync, getChapterStatus, planData, onNavigate, visibleChapters, refreshKey, readState]
    );

    // 데이터 메모이제이션
    const memoizedData = useMemo(() => NewBibleStep, []);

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
            data={memoizedData}
            extraData={`${refreshKey}-${planData?.id || 'no-plan'}-${readState?.length || 0}-${visibleChapters.size}-${Object.keys(readingTableData).length}`}
            keyExtractor={(item, index) => `${item.index}-${refreshKey}-${readState?.length || 0}-${index}`}
        />
    );
}

export default memo(NewTestament);