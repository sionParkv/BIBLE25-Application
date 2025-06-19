import { FlashList } from '@shopify/flash-list';
import { isEmpty } from 'lodash';
import { Center, Text } from 'native-base';
import { memo, useCallback, useEffect, useState } from 'react';
import { TouchableOpacity, View } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useBaseStyle, useNativeNavigation } from '../../../../hooks';
import { OldBibleStep } from '../../../../utils/define';
import { defaultStorage } from '../../../../utils/mmkv';
import { useBibleReading } from "../../../../utils/useBibleReading";

interface Props {
    readState: any;
    menuIndex: number;
    filterBooks?: number[]; // 특정 책들만 필터링
}

function OldTestament({ readState, menuIndex, filterBooks }: Props) {
    const { color } = useBaseStyle();
    const { navigation } = useNativeNavigation();

    const {
        planData,
        isChapterReadSync,
        getChapterStatus,
        loadPlan,
        loadReadingTableData,
        getTodayProgress,
        getYesterdayProgress
    } = useBibleReading();

    const [refreshKey, setRefreshKey] = useState(0);
    const [visibleChapters, setVisibleChapters] = useState<Set<string>>(new Set());

    // 컴포넌트가 포커스될 때마다 데이터 새로고침
    useEffect(() => {
        const unsubscribe = navigation.addListener('focus', () => {
            loadPlan();
            updateVisibleChapters();
        });

        return unsubscribe;
    }, [navigation, loadPlan]);

    // 일독 계획이 변경될 때마다 표시할 장들 업데이트
    useEffect(() => {
        if (planData) {
            updateVisibleChapters();
        }
    }, [planData]);

    // 표시할 장들 업데이트 (오늘 + 어제 못 읽은 장)
    const updateVisibleChapters = () => {
        if (!planData) {
            setVisibleChapters(new Set());
            return;
        }

        const chaptersToShow = new Set<string>();

        // 오늘 읽을 장들 추가
        const todayProgress = getTodayProgress();
        todayProgress.remainingChapters.forEach(chapter => {
            chaptersToShow.add(`${chapter.bookIndex}_${chapter.chapter}`);
        });

        // 어제 못 읽은 장들 추가
        const yesterdayProgress = getYesterdayProgress();
        yesterdayProgress.missedChapters.forEach(chapter => {
            chaptersToShow.add(`${chapter.bookIndex}_${chapter.chapter}`);
        });

        setVisibleChapters(chaptersToShow);
        setRefreshKey(prev => prev + 1);
    };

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

        // 일독 계획이 없는 경우 - 검은색 글자
        if (!planData) {
            const isReadFromState = !isEmpty(readState) && readState?.find(
                (data: any) => data.book === book && data.jang === chapter
            );

            return {
                ...baseStyle,
                color: isReadFromState ? color.bible : color.black,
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
                color: isRead ? '#4CAF50' : color.black, // 읽은 장은 초록색, 안 읽은 장은 검은색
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
                    color: color.black,
                };
        }
    }, [planData, isChapterReadSync, getChapterStatus, readState, color, visibleChapters, refreshKey]);

    const onNavigate = useCallback((book: number, chapter: number) => {
        defaultStorage.set('bible_book_connec', book);
        defaultStorage.set('bible_jang_connec', chapter);

        navigation.navigate(
            'BibleConectionScreen',
            menuIndex === 1 ? { sound: true } : { show: true }
        );
    }, [navigation, menuIndex]);

    const RenderItems = useCallback(
        ({ book, title, length }: { book: number; title: string; length: number }) => {
            return (
                <>
                    <Center>
                        <Text
                            fontSize={'18px'}
                            fontWeight={'bold'}
                            marginTop={5}
                            marginBottom={5}
                            key={title}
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
                            const isVisible = planData ? visibleChapters.has(chapterKey) : true;
                            const isRead = planData ? isChapterReadSync(book, chapter) : false;
                            const status = planData ? getChapterStatus(book, chapter) : 'normal';
                            const styleProps = getChapterStyle(book, chapter);

                            return (
                                <TouchableOpacity
                                    key={`${book}-${chapter}`}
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
                </>
            );
        },
        [getChapterStyle, isChapterReadSync, getChapterStatus, planData, onNavigate, visibleChapters, refreshKey]
    );

    return (
        <>
            <FlashList
                renderItem={({ item }) => {
                    return (
                        <RenderItems
                            key={`${item.name}-${refreshKey}`}
                            book={item.index}
                            length={item.count}
                            title={item.name}
                        />
                    );
                }}
                showsHorizontalScrollIndicator={true}
                estimatedItemSize={66}
                data={filterBooks ? OldBibleStep.filter(book => filterBooks.includes(book.index)) : OldBibleStep}
                extraData={refreshKey} // 강제 리렌더링을 위한 extraData
            />
        </>
    );
}

export default memo(OldTestament);