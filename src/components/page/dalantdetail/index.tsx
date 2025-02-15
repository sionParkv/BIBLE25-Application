import { StyleSheet, Text, View, Image, FlatList, TouchableOpacity,Modal } from 'react-native';
import BackMypageHeaderLayout from "../../layout/header/backMypageHeaer";
import { useRoute } from "@react-navigation/native";
import {useState} from "react";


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
    const [isFilterModalVisible, setFilterModalVisible] = useState(false);
    const [selectedFilter, setSelectedFilter] = useState('달란트 재적립(쿠폰환불)');

    const filterOptions = [
        '달란트 재적립(쿠폰환불)',
        '달란트 재적립(주문완료)',
        '달란트 재적립(상품환불)',
        '달란트 재적립(관리자)'
    ];
    const renderFilterModal = () => (
        <Modal
            animationType="fade"
            transparent={true}
            visible={isFilterModalVisible}
            onRequestClose={() => setFilterModalVisible(false)}
        >
            <TouchableOpacity
                style={styles.modalOverlay}
                activeOpacity={1}
                onPress={() => setFilterModalVisible(false)}
            >
                <View style={styles.modalContent}>
                    {filterOptions.map((option, index) => (
                        <TouchableOpacity
                            key={index}
                            style={styles.modalOption}
                            onPress={() => {
                                setSelectedFilter(option);
                                setFilterModalVisible(false);
                            }}
                        >
                            <Text style={[
                                styles.modalOptionText,
                                selectedFilter === option && styles.modalOptionTextSelected
                            ]}>
                                {option}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>
            </TouchableOpacity>
        </Modal>
    );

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
                            <Text style={styles.detailPointValue}>{point?.delete_points}</Text>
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
                            <Text style={styles.detailPointValue}>0</Text>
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
                    <TouchableOpacity style={styles.filterButton}>
                        <Text style={styles.filterButtonText}>달란트 제작림(쿠폰환불)</Text>
                        <Text style={styles.filterArrow}>▼</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.filterButton}>
                        <Text style={styles.filterButtonText}>전체</Text>
                        <Text style={styles.filterArrow}>▼</Text>
                    </TouchableOpacity>
                </View>
            </View>


            {/* 포인트 내역 리스트 */}
            <FlatList
                data={user}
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
            {renderFilterModal()}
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
        marginBottom: 24,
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
        gap: 8,
    },
    filterButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'white',
        paddingVertical: 8,
        paddingHorizontal: 12,
        borderRadius: 8,
        gap: 4,
    },
    filterButtonText: {
        fontSize: 13,
        color: '#333',
    },
    filterArrow: {
        fontSize: 12,
        color: '#666',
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
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    modalContent: {
        backgroundColor: 'white',
        borderRadius: 12,
        padding: 8,
        width: '80%',
        maxHeight: '70%',
    },
    modalOption: {
        paddingVertical: 12,
        paddingHorizontal: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#EEEEEE',
    },
    modalOptionText: {
        fontSize: 14,
        color: '#333',
    },
    modalOptionTextSelected: {
        color: '#75C2B8',
        fontWeight: '600',
    },

});