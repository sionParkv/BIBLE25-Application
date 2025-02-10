import {StyleSheet, Text, View, Image, TouchableOpacity} from "react-native";

export default function SettingsTab() {
    return (
        <View style={styles.container}>
            {/* 앱 정보 섹션 */}
            <View style={styles.appInfoContainer}>
                <View style={styles.appInfoContent}>
                    <Image
                        source={require('../../../assets/img/bibile25.png')}
                        style={styles.appIcon}
                    />
                    <View style={styles.appTextContainer}>
                        <Text style={styles.appName}>바이블25</Text>
                        <Text style={styles.appVersion}>현재버전 5.1.7 · 최신버전 5.1.7</Text>
                    </View>
                </View>
                <TouchableOpacity style={styles.updateButton}>
                    <Text style={styles.updateButtonText}>업데이트</Text>
                </TouchableOpacity>
            </View>

            {/* 앱정보 섹션 */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>앱정보</Text>
                <MenuItems items={[
                    "공지사항",
                    "FAQ",
                    "개인정보 취급 방침",
                    "서비스 이용약관",
                    "마케팅 정보 수집 방침"
                ]} />
            </View>

            {/* 기타 섹션 */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>기타</Text>
                <MenuItems items={["로그아웃"]} />
            </View>
        </View>
    );
}

// 메뉴 아이템 컴포넌트
const MenuItems = ({ items }:any) => {
    return (
        <View style={styles.menuContainer}>
            {items.map((item:any, index:any) => (
                <TouchableOpacity
                    key={index}
                    style={styles.menuItem}
                >
                    <Text style={styles.menuText}>{item}</Text>
                    <Text style={styles.menuArrow}>›</Text>
                </TouchableOpacity>
            ))}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F8F9FA',
    },
    appInfoContainer: {
        backgroundColor: '#FFFFFF',
        padding: 16,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
        marginTop:1
    },
    appInfoContent: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    appIcon: {
        width: 40,
        height: 40,
        borderRadius: 8,
    },
    appTextContainer: {
        marginLeft: 12,
    },
    appName: {
        fontSize: 16,
        fontWeight: '600',
        color: '#333333',
        marginBottom: 4,
    },
    appVersion: {
        fontSize: 13,
        color: '#666666',
    },
    updateButton: {
        backgroundColor: '#EEEEEE',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 6,
    },
    updateButtonText: {
        fontSize: 13,
        color: '#666666',
    },
    section: {
        marginBottom: 16,
    },
    sectionTitle: {
        fontSize: 15,
        fontWeight: '600',
        color: '#333333',
        marginLeft: 16,
        marginBottom: 8,
    },
    menuContainer: {
        backgroundColor: '#FFFFFF',
    },
    menuItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#F0F0F0',
    },
    menuText: {
        fontSize: 15,
        color: '#333333',
    },
    menuArrow: {
        fontSize: 18,
        color: '#CCCCCC',
    },
});