import React from 'react';
import { StyleSheet, Text, View, TouchableOpacity, Platform } from 'react-native';
import { List, Wrench, LayoutDashboard } from 'lucide-react-native';

const BottomNav = ({ activeTab, setActiveTab, isAdmin, systemAlerts = [], darkMode }) => {
    
    const theme = {
        bg: darkMode ? '#020617' : '#ffffff',
        border: darkMode ? '#1e293b' : '#e2e8f0',
        textActive: '#2563eb', // 藍色
        textInactive: darkMode ? '#64748b' : '#94a3b8'
    };

    return (
        <View style={[styles.container, { backgroundColor: theme.bg, borderTopColor: theme.border }]}>
            
            {/* 客戶列表按鈕 */}
            <TouchableOpacity 
                onPress={() => setActiveTab('clients')} 
                style={styles.tabBtn}
                activeOpacity={0.7}
            >
                <List color={activeTab === 'clients' ? theme.textActive : theme.textInactive} size={24} />
                <Text style={[styles.tabText, { color: activeTab === 'clients' ? theme.textActive : theme.textInactive }]}>
                    列表
                </Text>
            </TouchableOpacity>
            
            {/* 廠商名冊按鈕 */}
            <TouchableOpacity 
                onPress={() => setActiveTab('vendors')} 
                style={styles.tabBtn}
                activeOpacity={0.7}
            >
                <Wrench color={activeTab === 'vendors' ? '#f97316' : theme.textInactive} size={24} />
                <Text style={[styles.tabText, { color: activeTab === 'vendors' ? '#f97316' : theme.textInactive }]}>
                    廠商
                </Text>
            </TouchableOpacity>

            {/* 管理後台按鈕 (僅限管理員) */}
            {isAdmin && (
                <TouchableOpacity 
                    onPress={() => setActiveTab('dashboard')} 
                    style={styles.tabBtn}
                    activeOpacity={0.7}
                >
                    <View>
                        <LayoutDashboard color={activeTab === 'dashboard' ? theme.textActive : theme.textInactive} size={24} />
                        {/* 系統警報小紅點 */}
                        {systemAlerts.length > 0 && (
                            <View style={[styles.alertDot, { borderColor: theme.bg }]} />
                        )}
                    </View>
                    <Text style={[styles.tabText, { color: activeTab === 'dashboard' ? theme.textActive : theme.textInactive }]}>
                        後台
                    </Text>
                </TouchableOpacity>
            )}

        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        alignItems: 'center',
        paddingVertical: 12,
        // ★ 針對 iOS 底部橫條留出安全距離
        paddingBottom: Platform.OS === 'ios' ? 28 : 12, 
        borderTopWidth: 1,
        // 陰影效果
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -3 },
        shadowOpacity: 0.05,
        shadowRadius: 5,
        elevation: 8,
    },
    tabBtn: {
        alignItems: 'center',
        justifyContent: 'center',
        flex: 1,
    },
    tabText: {
        fontSize: 10,
        marginTop: 4,
        fontWeight: 'bold',
    },
    alertDot: {
        position: 'absolute',
        top: -2,
        right: -4,
        width: 10,
        height: 10,
        backgroundColor: '#ef4444',
        borderRadius: 5,
        borderWidth: 2,
    }
});

export default BottomNav;