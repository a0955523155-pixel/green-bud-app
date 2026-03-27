import React from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity } from 'react-native';
import { AlertTriangle, Clock, DollarSign, Megaphone, Monitor, CheckSquare } from 'lucide-react-native';

const MonitorPanel = ({ groupedItems = {}, onResolveAlert, onQuickUpdate, darkMode }) => {
    const theme = { bg: darkMode ? '#0f172a' : '#ffffff', textMain: darkMode ? '#ffffff' : '#1f2937', textSub: darkMode ? '#94a3b8' : '#6b7280', border: darkMode ? '#1e293b' : '#f3f4f6', cardBg: darkMode ? '#1e293b' : '#f8fafc' };

    const renderList = (items = [], type) => {
        if (items.length === 0) return <Text style={styles.emptyText}>目前無待辦事項</Text>;
        return items.map((item, idx) => {
            const isUrgent = item.days <= 3; const isExpired = item.days < 0;
            return (
                <View key={`monitor-${type}-${item.id}-${idx}`} style={[styles.itemRow, { borderBottomColor: theme.border }]}>
                    <View style={styles.itemInfo}>
                        <View style={styles.titleRow}>
                            {isUrgent && type !== 'alerts' && <View style={styles.urgentDot} />}
                            <Text style={[styles.itemName, { color: theme.textMain }]}>{item.name}</Text>
                        </View>
                        <Text style={styles.itemDesc}>{item.desc}</Text>
                        <Text style={styles.itemDate}>期限: {item.endDate || item.date}</Text>
                    </View>
                    <View style={styles.itemRight}>
                        {type !== 'alerts' && (
                            <View style={[styles.daysBadge, isExpired ? styles.bgRed : isUrgent ? styles.bgOrange : styles.bgGreen]}>
                                <Text style={[styles.daysText, isExpired ? styles.textRed : isUrgent ? styles.textOrange : styles.textGreen]}>{isExpired ? '已過期' : `剩 ${item.days} 天`}</Text>
                            </View>
                        )}
                        <TouchableOpacity onPress={() => type === 'alerts' ? onResolveAlert(item.id) : onQuickUpdate({ id: item.id, type, itemIndex: item.itemIndex, projectName: item.projectName })} style={styles.checkBtn}>
                            <CheckSquare color="#9ca3af" size={20} />
                        </TouchableOpacity>
                    </View>
                </View>
            );
        });
    };

    const Section = ({ title, icon: Icon, color, data, type }) => (
        <View style={[styles.sectionCard, { backgroundColor: theme.bg, borderColor: theme.border }]}>
            <View style={styles.sectionHeader}>
                <Icon color={color} size={20} />
                <Text style={[styles.sectionTitle, { color: theme.textMain }]}>{title}</Text>
            </View>
            <ScrollView style={styles.sectionScroll} showsVerticalScrollIndicator={false}>{renderList(data, type)}</ScrollView>
        </View>
    );

    return (
        <View style={styles.container}>
            <Section title="系統警示" icon={AlertTriangle} color="#ef4444" data={groupedItems.alerts} type="alerts" />
            <Section title="委託到期 (30天內)" icon={Clock} color="#f97316" data={groupedItems.commission} type="commission" />
            <Section title="待收付款 (30天內)" icon={DollarSign} color="#22c55e" data={groupedItems.payment} type="payment" />
            <Section title="廣告到期 (30天內)" icon={Megaphone} color="#3b82f6" data={groupedItems.ads} type="ads" />
            <Section title="廣告牆到期 (30天內)" icon={Monitor} color="#a855f7" data={groupedItems.adWalls} type="adWalls" />
        </View>
    );
};

const styles = StyleSheet.create({
    container: { gap: 16, paddingBottom: 20 },
    sectionCard: { padding: 16, borderRadius: 20, borderWidth: 1, maxHeight: 300 },
    sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
    sectionTitle: { fontSize: 16, fontWeight: 'bold' },
    sectionScroll: { flex: 1 },
    emptyText: { textAlign: 'center', color: '#9ca3af', fontStyle: 'italic', py: 10 },
    itemRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1 },
    itemInfo: { flex: 1, paddingRight: 8 },
    titleRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 2 },
    urgentDot: { width: 8, height: 8, backgroundColor: '#ef4444', borderRadius: 4 },
    itemName: { fontSize: 14, fontWeight: 'bold' },
    itemDesc: { fontSize: 12, color: '#6b7280', marginBottom: 2 },
    itemDate: { fontSize: 11, color: '#9ca3af', fontFamily: 'monospace' },
    itemRight: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    daysBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
    bgRed: { backgroundColor: '#fee2e2' }, textRed: { color: '#ef4444', fontSize: 10, fontWeight: 'bold' },
    bgOrange: { backgroundColor: '#ffedd5' }, textOrange: { color: '#ea580c', fontSize: 10, fontWeight: 'bold' },
    bgGreen: { backgroundColor: '#dcfce7' }, textGreen: { color: '#16a34a', fontSize: 10, fontWeight: 'bold' },
    checkBtn: { padding: 4 }
});

export default MonitorPanel;