import { StyleSheet, Text, View } from "react-native";
import BackMypageHeaderLayout from "../../layout/header/backMypageHeaer";
import Tabs from "../../layout/tab/tabs";
import {useMemo, useState} from "react";
import Dalant from "../../section/dalant";
import SettingsTab from "../../section/setting";


export default function MyPageScreen() {
    const [tab, setTab] = useState(0);
    const content = useMemo(() => {
        switch (tab) {
            case 0:
                return <Dalant />;
            case 1:
                return <SettingsTab />;
            default:
                return null;
        }
    }, [tab]);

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