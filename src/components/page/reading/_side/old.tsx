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
        loadReadingTableData
    } = useBibleReading();

    const [refreshKey, setRefreshKey] = useState(0);

    // 컴포넌트가 포커스될 때마다 데이터 새로고침
    useEffect(() => {
        const unsubscribe = navigation.addListener('focus', () => {
            loadPlan();
            // 현재 보고 있는 장들의 읽기 상태 미리 로드
            preloadReadingStates();
        });

        return unsubscribe;
    }, [navigation, loadPlan]);

    // 화면에 표시될 장들의 읽기 상태 미리 로드
    const preloadReadingStates = async () => {
        const booksToShow = filterBooks ?
            OldBibleStep.filter(book => filterBooks.includes(book.index)) :
            OldBibleStep;

        // 각 책의 첫 10장 정도만 미리 로드 (성능 최적화)
        for (const book of booksToShow.slice(0, 5)) {
            for (let chapter = 1; chapter <= Math.min(10, book.count); chapter++) {
                await loadReadingTableData(book.index, chapter);
            }
        }

        // 강제 리렌더링
        setRefreshKey(prev => prev + 1);
    };

    const getChapterStyle = useCallback((book: number, chapter: number) => {
        // 일독 계획이 있는 경우
        if (planData && (
            planData.planType === 'full_bible' ||
            planData.planType === 'old_testament' ||
            planData.planType === 'pentateuch' ||
            planData.planType === 'psalms'
        )) {
            const isRead = isChapterReadSync(book, chapter);
            const status = getChapterStatus(book, chapter);

            // 동그라미 기본 스타일
            const circleStyle = {
                borderRadius: 17.5,
                width: 35,
                height: 35,
                justifyContent: 'center' as const,
                alignItems: 'center' as const,
                position: 'relative' as const,
            };

            if (isRead) {
                // 2. 읽은 장 - 초록색 배경, 흰색 텍스트
                return {
                    ...circleStyle,
                    backgroundColor: '#4CAF50',
                    color: 'white',
                };
            }

            switch (status) {
                case 'today':
                    // 4. 오늘 읽을 장 - 빨간색 배경, 흰색 텍스트 (최우선 색깔)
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

                default: // future, normal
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

        // 일독 계획이 없는 경우 - reading_table과 기존 readState 확인
        const isReadFromTable = isChapterReadSync(book, chapter);

        // 기존 readState도 확인
        let isReadFromState = false;
        if (!isEmpty(readState)) {
            const checked = readState?.find(
                (data: any) => data.book === book && data.jang === chapter
            );
            isReadFromState = !!checked;
        }

        const isRead = isReadFromTable || isReadFromState;

        if (isRead) {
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
    }, [planData, isChapterReadSync, getChapterStatus, readState, color, refreshKey]);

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
                                                fontWeight: status === 'today' ? 'bold' : 'normal'
                                            }}
                                        >
                                            {chapter}
                                        </Text>
                                    </View>
                                    {/* 5. 이전에 못 읽은 장 - 느낌표 아이콘 표시 */}
                                    {status === 'missed' && !isRead && (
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
        [getChapterStyle, isChapterReadSync, getChapterStatus, planData, onNavigate, refreshKey]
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