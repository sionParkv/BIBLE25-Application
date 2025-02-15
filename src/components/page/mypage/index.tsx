import {NativeModules, Platform, StyleSheet, Text, View} from "react-native";
import BackMypageHeaderLayout from "../../layout/header/backMypageHeaer";
import Tabs from "../../layout/tab/tabs";
import {useEffect, useMemo, useState} from "react";
import Dalant from "../../section/dalant";
import SettingsTab from "../../section/setting";
import ReactNativeIdfaAaid from "@sparkfabrik/react-native-idfa-aaid";
import axios from "axios";


export default function MyPageScreen() {
    const [tab, setTab] = useState(0);
    const [point, setPoint] = useState<{
        account_email: string;
        adid: string;
        delete_points: number;
        get_points: number;
        lose_points: number;
        name: string;
        points: number;
        profile_nickname: string;
        userId: string;
    }>();
    const [user,setUser]=useState([]);

    useEffect(() => {
        (async () => {
            try {
                let adid: { id: string | null; isAdTrackingLimited: boolean } = {
                    id: "",
                    isAdTrackingLimited: false,
                };
                if (Platform.OS === "android") {
                    adid = await ReactNativeIdfaAaid.getAdvertisingInfo();
                }

                const response = await axios.get(
                    `https://bible25backend.givemeprice.co.kr/login/finduser`,
                    {
                        params: { adid: adid.id },
                    }
                );
                const response1 = await axios.get(
                    `https://bible25backend.givemeprice.co.kr/point`,
                    {
                        params: { account_email: response.data.account_email,type:'all',period:'all' },
                    }
                );

                setPoint(response.data)
                setUser(response1.data.list)
            } catch (error) {
                console.log(error);
            }
        })();
    }, []);

    // console.log("user",user);
    // console.log("point",point);console.log("user",user);
    // console.log("point",point);
    const content = useMemo(() => {
        switch (tab) {
            case 0:
                return <Dalant point={point} user={user} />;
            case 1:
                return <SettingsTab />;
            default:
                return null;
        }
    }, [tab, point,user]);
    return (
        <View style={styles.container}>
            <BackMypageHeaderLayout title="바이블25" />
            <Tabs
                menus={['홈', '설정']}
                onSelectHandler={(index) => {
                    setTab(index);
                }}
                selectedIndex={tab}
            />
            {content}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
    },


});