import { StyleSheet, Text, View, Image, FlatList, TouchableOpacity } from 'react-native';
import BackMypageHeaderLayout from "../../layout/header/backMypageHeaer";
import { useRoute } from "@react-navigation/native";
import {useCallback, useState} from 'react';
import DropDownPicker from 'react-native-dropdown-picker';
import { format, subDays, subMonths, parseISO, isAfter, isSameDay } from 'date-fns';
import {toZonedTime } from 'date-fns-tz';

interface RouteParams {
    point?: {
        account_email: string;
        adid: string;
        delete_points: number;
        get_points: number;
        lose_points: number;
        name: string;
        points: number;
        profile_nickname: string;
        userId: string;
    };
    user: {
        company: string;
        id: number;
        point_type: string;
        points: number;
        time: string;
        today: string;
    }[];
}

export default function PointHistoryScreen() {
    const route = useRoute();
    const { point, user } = route.params as RouteParams;
    const getKoreanDate = () => {
        return toZonedTime(new Date(), 'Asia/Seoul');
    };

    // 첫 번째 드롭다운 상태
    const [open, setOpen] = useState(false);
    const [value, setValue] = useState('전체');
    const [items, setItems] = useState([
        { label: '전체', value: '전체' },
        { label: '쓴', value: '쓴 달란트' },
        { label: '번', value: '번 달란트' },
        { label: '만기', value: '만기 달란트' },
    ]);

    // 두 번째 드롭다운 상태
    const [open2, setOpen2] = useState(false);
    const [value2, setValue2] = useState('전체');
    const [items2, setItems2] = useState([
        { label: '전체', value: '전체' },
        { label: '일주일', value: '일주일' },
        { label: '한달', value: '한달' },
        { label: '세달', value: '세달' },
    ]);
    const getFilteredData = useCallback(() => {
        const koreanToday = getKoreanDate();

        // 포인트 타입 필터링
        let filtered = user.filter(item => {
            if (value === '전체') return true;
            return item.point_type === value;
        });

        // 날짜 필터링
        filtered = filtered.filter(item => {
            const itemDate = parseISO(item.today);

            switch (value2) {
                case '일주일': {
                    const weekAgo = subDays(koreanToday, 7);
                    return isAfter(itemDate, weekAgo) || isSameDay(itemDate, weekAgo);
                }
                case '한달': {
                    const monthAgo = subMonths(koreanToday, 1);
                    return isAfter(itemDate, monthAgo) || isSameDay(itemDate, monthAgo);
                }
                case '세달': {
                    const threeMonthsAgo = subMonths(koreanToday, 3);
                    return isAfter(itemDate, threeMonthsAgo) || isSameDay(itemDate, threeMonthsAgo);
                }
                default:
                    return true;
            }
        });

        // 날짜순으로 정렬 (최신순)
        return filtered.sort((a, b) => {
            const dateA = parseISO(a.today);
            const dateB = parseISO(b.today);
            return dateB.getTime() - dateA.getTime();
        });
    }, [user, value, value2]);

    const filteredData = getFilteredData();
    // const filteredData = user.filter(item => {
    //     if (value === '전체') return true;
    //     return item.point_type === value;
    // });

    return (
        <View style={styles.container}>
            <BackMypageHeaderLayout title="달란트 내역" />

            {/* 상단 포인트 카드 섹션 */}
            <View style={styles.pointCard}>
                <View style={styles.headerSection}>
                    <View style={styles.currentPointSection}>
                        <Text style={styles.mainLabel}>현재 달란트</Text>
                        <View style={styles.pointValueContainer}>
                            <Image
                                source={require("../../../assets/img/D34.png")}
                                style={styles.mainPointIcon}
                            />
                            <Text style={styles.mainPointValue}>{point?.points}</Text>
                            <Text style={styles.wonText}>원</Text>
                        </View>
                    </View>
                    <TouchableOpacity style={styles.usePointButton}>
                        <Text style={styles.usePointButtonText}>달란트사용</Text>
                    </TouchableOpacity>
                </View>

                <View style={styles.pointDetailsSection}>
                    <View style={styles.pointDetailItem}>
                        <Text style={styles.detailLabel}>번 달란트</Text>
                        <View style={styles.detailValueContainer}>
                            <Image
                                source={require("../../../assets/img/D34.png")}
                                style={styles.detailPointIcon}
                            />
                            <Text style={styles.detailPointValue}>{point?.get_points}</Text>
                            <Text style={styles.detailWonText}>원</Text>
                        </View>
                    </View>

                    <View style={styles.pointDetailItem}>
                        <Text style={styles.detailLabel}>쓴 달란트</Text>
                        <View style={styles.detailValueContainer}>
                            <Image
                                source={require("../../../assets/img/D34.png")}
                                style={styles.detailPointIcon}
                            />
                            <Text style={styles.detailPointValue}>{point?.lose_points}</Text>
                            <Text style={styles.detailWonText}>원</Text>
                        </View>
                    </View>

                    <View style={styles.pointDetailItem}>
                        <Text style={styles.detailLabel}>만기 달란트</Text>
                        <View style={styles.detailValueContainer}>
                            <Image
                                source={require("../../../assets/img/D34.png")}
                                style={styles.detailPointIcon}
                            />
                            <Text style={styles.detailPointValue}>{point?.delete_points}</Text>
                            <Text style={styles.detailWonText}>원</Text>
                        </View>
                    </View>
                </View>
            </View>

            {/* 상단 총 건수 및 필터 섹션 */}
            <View style={styles.topSection}>
                <View style={styles.totalCount}>
                    <Text style={styles.totalCountText}>총 </Text>
                    <Text style={styles.totalCountNumber}>{user.length}</Text>
                    <Text style={styles.totalCountText}>건</Text>
                </View>
                <View style={styles.filterButtons}>
                    <View style={styles.dropdownContainer}>
                        <DropDownPicker
                            open={open}
                            value={value}
                            items={items}
                            setOpen={setOpen}
                            setValue={setValue}
                            setItems={setItems}
                            style={styles.dropdown}
                            textStyle={styles.dropdownText}
                            dropDownContainerStyle={styles.dropdownPanel}
                            listItemContainerStyle={styles.dropdownItemContainer}
                            // placeholder="달란트 재적립"
                            zIndex={2000}
                        />
                    </View>
                    <View style={styles.dropdownContainer}>
                        <DropDownPicker
                            open={open2}
                            value={value2}
                            items={items2}
                            setOpen={setOpen2}
                            setValue={setValue2}
                            setItems={setItems2}
                            style={styles.dropdown}
                            textStyle={styles.dropdownText}
                            dropDownContainerStyle={styles.dropdownPanel}
                            listItemContainerStyle={styles.dropdownItemContainer}
                            zIndex={1000}
                        />
                    </View>
                </View>
            </View>

            {/* 포인트 내역 리스트 */}
            <FlatList
                data={filteredData}
                renderItem={({ item }) => (
                    <View style={styles.historyItemCard}>
                        <Text style={styles.historyDateTime}>
                            {item.today} | {item.time}
                        </Text>
                        <View style={styles.historyContent}>
                            <Text style={styles.historyTitle}>{item.point_type}</Text>
                            <View style={styles.historyPoints}>
                                <Image
                                    source={require("../../../assets/img/D34.png")}
                                    style={styles.historyPointIcon}
                                />
                                <Text style={styles.historyPointValue}>{item.points}원</Text>
                            </View>
                        </View>
                    </View>
                )}
                keyExtractor={item => item.id.toString()}
                style={styles.historyList}
                contentContainerStyle={styles.historyListContent}
                showsVerticalScrollIndicator={false}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
        padding: 16,
    },
    pointCard: {
        backgroundColor: 'white',
        borderRadius: 20,
        padding: 20,
        marginBottom: 16,
        shadowColor: "#000",
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    headerSection: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingBottom: 24,
        borderBottomWidth:1,
        borderBottomColor: '#EEEEEE',
    },
    currentPointSection: {
        flex: 1,
    },
    mainLabel: {
        fontSize: 16,
        color: '#333',
        fontWeight: '600',
        marginBottom: 8,
    },
    pointValueContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    mainPointIcon: {
        width: 28,
        height: 28,
        marginRight: 8,
    },
    mainPointValue: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#333',
    },
    wonText: {
        fontSize: 20,
        color: '#333',
        marginLeft: 4,
    },
    usePointButton: {
        backgroundColor: '#75C2B8',
        paddingVertical: 10,
        paddingHorizontal: 20,
        borderRadius: 8,
    },
    usePointButtonText: {
        color: 'white',
        fontSize: 14,
        fontWeight: '600',
    },
    pointDetailsSection: {
        marginTop: 8,
    },
    pointDetailItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#EEEEEE',
    },
    detailLabel: {
        fontSize: 14,
        color: '#666',
    },
    detailValueContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    detailPointIcon: {
        width: 16,
        height: 16,
        marginRight: 4,
    },
    detailPointValue: {
        fontSize: 14,
        color: '#333',
        fontWeight: '500',
    },
    detailWonText: {
        fontSize: 14,
        color: '#333',
        marginLeft: 2,
    },
    topSection: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
        paddingHorizontal: 4,
        zIndex: 100,
    },
    totalCount: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    totalCountText: {
        fontSize: 16,
        color: '#333',
    },
    totalCountNumber: {
        fontSize: 16,
        color: '#75C2B8',
        fontWeight: '600',
        marginHorizontal: 2,
    },
    filterButtons: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        zIndex: 2000,
    },
    dropdownContainer: {
        width: 100,
        marginHorizontal: 4,
        borderWidth: 1,
        borderColor: '#E5E5E5',
        borderRadius: 8,
    },
    dropdown: {
        backgroundColor: 'white',
        borderWidth: 1,
        borderColor: '#E5E5E5',
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 8,
        minHeight: 40,
    },
    dropdownPanel: {
        backgroundColor: 'white',
        borderWidth: 1,
        borderColor: '#E5E5E5',
        borderRadius: 8,
        position: 'absolute',
        left: 0,
        right: 0,
    },
    dropdownText: {
        fontSize: 13,
        color: '#333',
    },
    dropdownItemContainer: {
        borderBottomWidth: 1,
        borderBottomColor: '#E5E5E5',
        paddingVertical: 10,
    },
    historyList: {
        flex: 1,
    },
    historyListContent: {
        gap: 12,
    },
    historyItemCard: {
        backgroundColor: 'white',
        borderRadius: 12,
        padding: 16,
    },
    historyDateTime: {
        fontSize: 16,
        color: '#75C2B8',
        marginBottom: 8,
    },
    historyContent: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    historyTitle: {
        fontSize: 16,
        color: '#333',
        fontWeight: '600',
    },
    historyPoints: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    historyPointIcon: {
        width: 20,
        height: 20,
    },
    historyPointValue: {
        fontSize: 18,
        color: '#333',
        fontWeight: '600',
    },
});