import { FlashList } from '@shopify/flash-list';
import { isEmpty } from 'lodash';
import { Center, Text } from 'native-base';
import { memo, useCallback, useEffect } from 'react';
import { TouchableOpacity, View } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useBaseStyle, useNativeNavigation } from '../../../../hooks';
import { OldBibleStep } from '../../../../utils/define';
import { defaultStorage } from '../../../../utils/mmkv';
import {useBibleReading} from "../../../../utils/useBibleReading";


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
        isChapterRead,
        getChapterStatus,
        loadPlan
    } = useBibleReading();

    // 컴포넌트가 포커스될 때마다 데이터 새로고침
    useEffect(() => {
        const unsubscribe = navigation.addListener('focus', () => {
            loadPlan();
        });

        return unsubscribe;
    }, [navigation, loadPlan]);

    const getChapterStyle = (book: number, chapter: number) => {
        // 일독 계획이 있는 경우
        if (planData && (planData.planType === 'full_bible' || planData.planType === 'old_testament' || planData.planType === 'pentateuch' || planData.planType === 'psalms')) {
            const isRead = isChapterRead(book, chapter);
            const status = getChapterStatus(book, chapter);

            if (isRead) {
                // 읽은 장은 항상 초록색
                return {
                    backgroundColor: '#4CAF50',
                    color: 'white',
                    borderRadius: 20,
                    width: 35,
                    height: 35,
                    justifyContent: 'center',
                    alignItems: 'center'
                };
            }

            switch (status) {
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
                            const isRead = planData ? isChapterRead(book, chapter) : false;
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
                                        {status === 'missed' && !isRead && (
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
        [readState, planData, isChapterRead, getChapterStatus]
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
                data={filterBooks ? OldBibleStep.filter(book => filterBooks.includes(book.index)) : OldBibleStep}
            />
        </>
    );
}

export default memo(OldTestament);