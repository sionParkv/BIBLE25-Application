import {Image, StyleSheet, Text, TouchableOpacity, View} from "react-native";
import {navigate} from "../../../../RootNavigation";
import {useNavigation} from "@react-navigation/native";


interface DalantProps {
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
    user?:{company: string, id: number, point_type: string, points: number, time: string, today: string} | null;
}

export default function Dalant({point,user}: DalantProps) {
    const navigation = useNavigation();
    // console.log(point);
    const onclick=  ()=>{
        navigation.navigate('PointHistoryScreen', {
            point: point,
            user: user
        });
    }
    return (
        <TouchableOpacity style={styles.dalantCard} onPress={onclick}>
            <View style={styles.titleContainer}>
                <Text style={styles.title}>{point?.name}님 총 누적 달란트</Text>
            </View>
            <View style={styles.mainContent}>
                <View style={styles.pointContainer}>
                    <Image source={require("../../../assets/img/D34.png")} style={styles.mainIcon}/>
                    <Text style={styles.mainPoints}>{point?.get_points}</Text>
                    <Text style={{fontSize:14,marginTop:100}}>원</Text>
                </View>
                <Image source={require("../../../assets/img/daller.png")} style={styles.moneyBagImage}/>
            </View>
            <View style={styles.divider}/>
            <View style={styles.subContainer}>
                <Text style={styles.subTitle}>안 쓴 달란트</Text>
                <View style={styles.subPointContainer}>
                    <Image source={require("../../../assets/img/D34.png")} style={styles.subIcon}/>
                    <Text style={styles.subPoints}>{point?.points}원</Text>
                </View>
            </View>
            {/*<View style={styles.divider}/>*/}
            {/*<View style={styles.bottomContainer}>*/}
            {/*    <View style={styles.bottomItem}>*/}
            {/*        <Text style={styles.bottomTitle}>번 달란트(누적)</Text>*/}
            {/*        <View style={styles.bottomPointContainer}>*/}
            {/*            <Image source={require("../../../assets/img/D34.png")} style={styles.bottomIcon}/>*/}
            {/*            <Text style={styles.bottomPoints}>0원</Text>*/}
            {/*        </View>*/}
            {/*    </View>*/}
            {/*    <View style={styles.bottomItem}>*/}
            {/*        <Text style={styles.bottomTitle}>얻은 달란트(누적)</Text>*/}
            {/*        <View style={styles.bottomPointContainer}>*/}
            {/*            <Image source={require("../../../assets/img/D34.png")} style={styles.bottomIcon}/>*/}
            {/*            <Text style={styles.bottomPoints}>0원</Text>*/}
            {/*        </View>*/}
            {/*    </View>*/}
            {/*</View>*/}
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    dalantCard: {
        backgroundColor: '#ffffff',
        borderRadius: 20,
        padding: 20,
        margin: 16,
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.08,
        shadowRadius: 8,
        elevation: 3,

    },
    titleContainer: {
        marginBottom: 16,
    },
    title: {
        fontSize: 18,
        fontWeight: '600',
        color: '#333333',
    },
    mainContent: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 24,
    },
    pointContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    mainIcon: {
        width: 34,
        height: 34,
        marginRight: 8,
        marginTop:90,
    },
    mainPoints: {
        marginTop:90,
        fontSize: 30,
        fontWeight: 'bold',
        color: '#333333',
    },
    moneyBagImage: {
        width: 97,
        height: 124,
    },
    subContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
    },
    subTitle: {
        fontSize: 16,
        color: '#666666',
    },
    subPointContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    subIcon: {
        width: 16,
        height: 16,
        marginRight: 4,
    },
    subPoints: {
        fontSize: 16,
        color: '#333333',
    },
    divider: {
        height: 1,
        backgroundColor: '#EEEEEE',
        marginBottom: 20,
    },
    bottomContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    bottomItem: {
        flex: 1,
        alignItems: 'center'
    },
    bottomTitle: {
        fontSize: 14,
        color: '#666666',
        marginBottom: 8,
        justifyContent: 'center'
    },
    bottomPointContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center'
    },
    bottomIcon: {
        width: 23,
        height: 23,
        marginRight: 6,
    },
    bottomPoints: {
        fontSize: 18,
        fontWeight: '600',
        color: '#333333',
    },
});