import { StyleSheet, Text, View, Image, FlatList } from 'react-native';
import BackMypageHeaderLayout from "../../layout/header/backMypageHeaer";
import {useRoute} from "@react-navigation/native";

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
    console.log("user",user)

    return (


        <View style={styles.container}>
            <BackMypageHeaderLayout title="달란트 내역" />
            {/* 상단 포인트 카드 섹션 */}
            <View style={styles.pointCard}>
                <View style={styles.pointItem}>
                    <Text style={styles.pointLabel}>현재 달란트</Text>
                    <View style={styles.pointValueContainer}>
                        <Image source={require("../../../assets/img/D34.png")} style={styles.pointIcon}/>
                        <Text style={styles.pointValue}>{point?.points}원</Text>
                    </View>
                </View>
                <View style={styles.separator} />

                <View style={styles.pointItem}>
                    <Text style={styles.pointLabel}>번 달란트</Text>
                    <View style={styles.pointValueContainer}>
                        <Image source={require("../../../assets/img/D34.png")} style={styles.pointIcon}/>
                        <Text style={styles.pointValue}>{point?.get_points}원</Text>
                    </View>
                </View>
                <View style={styles.separator} />

                <View style={styles.pointItem}>
                    <Text style={styles.pointLabel}>쓴 달란트</Text>
                    <View style={styles.pointValueContainer}>
                        <Image source={require("../../../assets/img/D34.png")} style={styles.pointIcon}/>
                        <Text style={styles.pointValue}>{point?.delete_points}원</Text>
                    </View>
                </View>
                <View style={styles.separator} />

                <View style={styles.pointItem}>
                    <Text style={styles.pointLabel}>만기 달란트</Text>
                    <View style={styles.pointValueContainer}>
                        <Image source={require("../../../assets/img/D34.png")} style={styles.pointIcon}/>
                        <Text style={styles.pointValue}>0원</Text>
                    </View>
                </View>
            </View>

            {/* 필터 섹션 */}
            <View style={styles.filterSection}>
                <View style={styles.filterContainer}>
                    <Text>달란트 제작일(주문완료)</Text>
                    <Text style={styles.filterArrow}>▼</Text>
                </View>
                <View style={styles.filterContainer}>
                    <Text>전체</Text>
                    <Text style={styles.filterArrow}>▼</Text>
                </View>
            </View>

            {/* 포인트 내역 FlatList */}
            <FlatList
                data={user}
                renderItem={({ item }) => (
                    <View style={styles.historyItem}>
                        <View>
                            <Text style={styles.historyDate}>{item.today} | {item.time}</Text>
                            <Text style={styles.historyTitle}>{item.point_type}</Text>
                        </View>
                        <View style={styles.pointValueContainer}>
                            <Image source={require("../../../assets/img/D34.png")} style={styles.pointIcon}/>
                            <Text style={styles.pointValue}>{item.points}원</Text>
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
        borderRadius: 12,
        padding: 16,
        marginBottom: 16,
    },
    pointItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 8,
    },
    pointLabel: {
        fontSize: 14,
        color: '#333',
    },
    pointValueContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    pointIcon: {
        width: 16,
        height: 16,
        marginRight: 4,
    },
    pointValue: {
        fontSize: 14,
        fontWeight: '500',
        color: '#333',
    },
    separator: {
        height: 1,
        backgroundColor: '#eee',
        marginVertical: 4,
    },
    filterSection: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 16,
    },
    filterContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    filterArrow: {
        marginLeft: 4,
        color: '#666',
    },
    historyList: {
        flex: 1,
    },
    historyListContent: {
        backgroundColor: 'white',
        borderRadius: 12,
        padding: 16,
    },
    historyItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 8,
    },
    historyDate: {
        fontSize: 12,
        color: '#666',
        marginBottom: 4,
    },
    historyTitle: {
        fontSize: 14,
        color: '#333',
    },
});