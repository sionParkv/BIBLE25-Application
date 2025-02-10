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
    const [point,setPoint] = useState(0);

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
                console.log("response",response.data);
                setPoint(response.data.points)
            } catch (error) {
                console.log(error);
            }
        })();
    }, []);
    console.log("point",point);
    const content = useMemo(() => {
        switch (tab) {
            case 0:
                return <Dalant point={point} />;
            case 1:
                return <SettingsTab />;
            default:
                return null;
        }
    }, [tab, point]);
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