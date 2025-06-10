import { FlashList } from '@shopify/flash-list';
import { isEmpty } from 'lodash';
import { Center, Text } from 'native-base';
import { memo, useCallback, useEffect, useState } from 'react';
import { TouchableOpacity, View } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useBaseStyle, useNativeNavigation } from '../../../../hooks';
import { NewBibleStep } from '../../../../utils/define';
import { defaultStorage } from '../../../../utils/mmkv';

interface Props {
    readState: any;
    menuIndex: number;
}

interface ChapterStatus {
    book: number;
    chapter: number;
    status: 'today' | 'yesterday' | 'missed' | 'completed' | 'future' | 'normal';
    isRead: boolean;
}

function NewTestament({ readState, menuIndex }: Props) {
    const { color } = useBaseStyle();
    const { navigation } = useNativeNavigation();

    const [planData, setPlanData] = useState<any>(null);
    const [chapterStatuses, setChapterStatuses] = useState<ChapterStatus[]>([]);

    useEffect(() => {
        loadPlanData();
    }, []);

    const loadPlanData = () => {
        const savedPlan = defaultStorage.getString('bible_reading_plan');
        if (savedPlan) {
            const data = JSON.parse(savedPlan);
            setPlanData(data);
            generateChapterStatuses(data);
        }
    };

    const generateChapterStatuses = (data: any) => {
        if (!data || data.planType === 'old_testament') return;

        const startDate = new Date(data.startDate);
        const today = new Date();
        const currentDayNumber = Math.floor((today.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)) + 1;

        const statuses: ChapterStatus[] = [];
        let chapterIndex = 0;

        const bibleData = data.planType === 'new_testament' ? NewBibleStep :
            data.planType === 'full_bible' ? NewBibleStep : [];

        if (bibleData.length === 0) return;

        const offset = data.planType === 'full_bible' ? 939 : 0;

        for (let day = 1; day <= data.totalDays; day++) {
            const chaptersForDay = Math.min(data.chaptersPerDay, data.totalChapters - chapterIndex);

            for (let i = 0; i < chaptersForDay && chapterIndex < data.totalChapters; i++) {
                if (data.planType === 'full_bible' && chapterIndex < offset) {
                    chapterIndex++;
                    continue;
                }

                const adjustedIndex = data.planType === 'full_bible' ? chapterIndex - offset : chapterIndex;
                let bookIndex = 0;
                let chapterCount = 0;

                for (const book of bibleData) {
                    if (chapterCount + book.count > adjustedIndex) {
                        const chapterInBook = (adjustedIndex - chapterCount) + 1;

                        const isRead = data.readChapters.some((r: any) =>
                            r.book === book.index && r.chapter === chapterInBook && r.isRead
                        );

                        let status: 'today' | 'yesterday' | 'missed' | 'completed' | 'future';

                        if (day < currentDayNumber) {
                            status = isRead ? 'completed' : 'missed';
                        } else if (day === currentDayNumber) {
                            status = 'today';
                        } else if (day === currentDayNumber - 1) {
                            status = 'yesterday';
                        } else {
                            status = 'future';
                        }

                        statuses.push({
                            book: book.index,
                            chapter: chapterInBook,
                            status,
                            isRead
                        });
                        break;
                    }
                    chapterCount += book.count;
                }
                chapterIndex++;
            }
        }

        setChapterStatuses(statuses);
    };

    const getChapterStyle = (book: number, chapter: number) => {
        if (planData && (planData.planType === 'full_bible' || planData.planType === 'new_testament')) {
            const chapterStatus = chapterStatuses.find(
                status => status.book === book && status.chapter === chapter
            );

            if (chapterStatus) {
                // 동그라미 기본 스타일
                const circleStyle = {
                    borderRadius: 17.5,
                    width: 35,
                    height: 35,
                    justifyContent: 'center' as const,
                    alignItems: 'center' as const,
                };

                if (chapterStatus.isRead) {
                    // 2. 읽은 장 - 초록색 배경, 흰색 텍스트
                    return {
                        ...circleStyle,
                        backgroundColor: '#4CAF50',
                        color: 'white',
                    };
                }

                switch (chapterStatus.status) {
                    case 'today':
                        // 4. 오늘 읽을 장 - 빨간색 배경, 흰색 텍스트
                        return {
                            ...circleStyle,
                            backgroundColor: '#F44336',
                            color: 'white',
                        };
                    case 'yesterday':
                        // 3. 어제 읽을 장 - 파란색 배경, 흰색 텍스트
                        return {
                            ...circleStyle,
                            backgroundColor: '#2196F3',
                            color: 'white',
                        };
                    case 'missed':
                        // 5. 이전에 못 읽은 장 - 검정색 테두리, 검정색 텍스트
                        return {
                            ...circleStyle,
                            backgroundColor: 'transparent',
                            color: '#333333',
                            borderWidth: 1,
                            borderColor: '#333333',
                        };
                    default: // future
                        // 1. 안 읽은 장 - 검정색 텍스트 (동그라미 없음)
                        return {
                            width: 35,
                            height: 35,
                            justifyContent: 'center' as const,
                            alignItems: 'center' as const,
                            color: '#333333',
                        };
                }
            }
        }

        // 기본 읽기 상태 확인 (일독 계획이 없는 경우)
        if (isEmpty(readState)) {
            return {
                color: color.black,
                width: 35,
                height: 35,
                justifyContent: 'center' as const,
                alignItems: 'center' as const,
            };
        }

        const checked = readState?.find(
            (data: any) => data.book === book && data.jang === chapter
        );

        if (checked) {
            return {
                color: color.bible,
                width: 35,
                height: 35,
                justifyContent: 'center' as const,
                alignItems: 'center' as const,
            };
        } else {
            return {
                color: color.black,
                width: 35,
                height: 35,
                justifyContent: 'center' as const,
                alignItems: 'center' as const,
            };
        }
    };

    const onNavigate = (book: number, chapter: number) => {
        defaultStorage.set('bible_book_connec', book);
        defaultStorage.set('bible_jang_connec', chapter);

        navigation.navigate(
            'BibleConectionScreen',
            menuIndex === 1 ? { sound: true } : { show: true }
        );
    };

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
                            const chapterStatus = chapterStatuses.find(
                                status => status.book === book && status.chapter === chapter
                            );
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
                                                fontWeight: chapterStatus?.status === 'today' ? 'bold' : 'normal'
                                            }}
                                        >
                                            {chapter}
                                        </Text>
                                    </View>
                                    {/* 5. 이전에 못 읽은 장 - 느낌표 아이콘 표시 */}
                                    {chapterStatus?.status === 'missed' && !chapterStatus?.isRead && (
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
        [readState, chapterStatuses, planData]
    );

    return (
        <>


            <FlashList
                renderItem={({ item }) => {
                    return (
                        <RenderItems
                            key={item.name}
                            book={item.index}
                            length={item.count}
                            title={item.name}
                        />
                    );
                }}
                showsHorizontalScrollIndicator={true}
                estimatedItemSize={66}
                data={NewBibleStep}
            />
        </>
    );
}

export default memo(NewTestament);