import { FlashList } from '@shopify/flash-list';
import { isEmpty } from 'lodash';
import { Center, Text, Badge } from 'native-base';
import { memo, useCallback, useEffect, useState } from 'react';
import { TouchableOpacity, View } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useBaseStyle, useNativeNavigation } from '../../../../hooks';
import { OldBibleStep } from '../../../../utils/define';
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

function OldTestament({ readState, menuIndex }: Props) {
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
        if (!data || data.planType === 'new_testament') return;

        const startDate = new Date(data.startDate);
        const today = new Date();
        const currentDayNumber = Math.floor((today.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)) + 1;

        const statuses: ChapterStatus[] = [];
        let chapterIndex = 0;

        // 일독 계획에 따른 상태 설정
        for (let day = 1; day <= data.totalDays; day++) {
            const chaptersForDay = Math.min(data.chaptersPerDay, data.totalChapters - chapterIndex);

            for (let i = 0; i < chaptersForDay && chapterIndex < data.totalChapters; i++) {
                let bookIndex = 0;
                let chapterCount = 0;

                for (const book of OldBibleStep) {
                    if (chapterCount + book.count > chapterIndex) {
                        const chapterInBook = (chapterIndex - chapterCount) + 1;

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
        // 일독 계획이 있는 경우
        if (planData && (planData.planType === 'full_bible' || planData.planType === 'old_testament')) {
            const chapterStatus = chapterStatuses.find(
                status => status.book === book && status.chapter === chapter
            );

            if (chapterStatus) {
                switch (chapterStatus.status) {
                    case 'completed':
                        return {
                            backgroundColor: '#4CAF50',
                            color: 'white',
                            borderRadius: 20,
                            width: 35,
                            height: 35,
                            justifyContent: 'center',
                            alignItems: 'center'
                        };
                    case 'today':
                        return {
                            backgroundColor: '#F44336',
                            color: 'white',
                            borderRadius: 20,
                            width: 35,
                            height: 35,
                            justifyContent: 'center',
                            alignItems: 'center'
                        };
                    case 'yesterday':
                        return {
                            backgroundColor: '#2196F3',
                            color: 'white',
                            borderRadius: 20,
                            width: 35,
                            height: 35,
                            justifyContent: 'center',
                            alignItems: 'center'
                        };
                    case 'missed':
                        return {
                            backgroundColor: 'transparent',
                            color: '#333333',
                            borderRadius: 20,
                            width: 35,
                            height: 35,
                            justifyContent: 'center',
                            alignItems: 'center',
                            borderWidth: 1,
                            borderColor: '#333333'
                        };
                    default: // future
                        return {
                            backgroundColor: 'transparent',
                            color: '#666666',
                            borderRadius: 20,
                            width: 35,
                            height: 35,
                            justifyContent: 'center',
                            alignItems: 'center'
                        };
                }
            }
        }

        // 기본 읽기 상태 확인 (일독 계획이 없는 경우)
        if (isEmpty(readState)) {
            return {
                color: color.black,
                width: 35,
                height: 30,
                justifyContent: 'center',
                alignItems: 'center'
            };
        }

        const checked = readState?.find(
            (data: any) => data.book === book && data.jang === chapter
        );

        if (checked) {
            return {
                color: color.bible,
                width: 35,
                height: 30,
                justifyContent: 'center',
                alignItems: 'center'
            };
        } else {
            return {
                color: color.black,
                width: 35,
                height: 30,
                justifyContent: 'center',
                alignItems: 'center'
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

    const markChapterAsRead = (book: number, chapter: number) => {
        if (planData) {
            const updatedReadChapters = [...planData.readChapters];
            const existingIndex = updatedReadChapters.findIndex(
                (r: any) => r.book === book && r.chapter === chapter
            );

            if (existingIndex >= 0) {
                updatedReadChapters[existingIndex].isRead = true;
                updatedReadChapters[existingIndex].date = new Date().toISOString();
            } else {
                updatedReadChapters.push({
                    book,
                    chapter,
                    date: new Date().toISOString(),
                    isRead: true,
                    type: 'completed'
                });
            }

            const updatedPlanData = {
                ...planData,
                readChapters: updatedReadChapters
            };

            setPlanData(updatedPlanData);
            defaultStorage.set('bible_reading_plan', JSON.stringify(updatedPlanData));
            generateChapterStatuses(updatedPlanData);
        }
    };

    const RenderItems = useCallback(
        ({
             book,
             title,
             length
         }: {
            book: number;
            title: string;
            length: number;
        }) => {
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
                                        {chapterStatus?.status === 'missed' && (
                                            <Icon
                                                name="priority-high"
                                                size={12}
                                                color="#F44336"
                                                style={{
                                                    position: 'absolute',
                                                    top: -2,
                                                    right: -2
                                                }}
                                            />
                                        )}
                                    </View>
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
            {planData && (
                <View style={{ padding: 10, backgroundColor: '#F0F9FF' }}>
                    <Text style={{ textAlign: 'center', fontSize: 14, color: '#666' }}>
                        📖 {planData.planName} 일독 진행중
                    </Text>
                    <Text style={{ textAlign: 'center', fontSize: 12, color: '#666', marginTop: 2 }}>
                        하루 {planData.chaptersPerDay}장씩 • 예상시간 {planData.minutesPerDay}분
                    </Text>
                </View>
            )}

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
                data={OldBibleStep}
            />
        </>
    );
}

export default memo(OldTestament);