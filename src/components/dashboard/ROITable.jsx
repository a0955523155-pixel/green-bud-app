import React, { useMemo } from 'react';
import { StyleSheet, Text, View, ScrollView } from 'react-native';
import { TrendingUp, Users } from 'lucide-react-native';

const ROITable = ({ marketingStats = {}, projectAds = {}, dashTimeFrame, statYear, statMonth, darkMode }) => {
    const theme = { bg: darkMode ? '#0f172a' : '#ffffff', textMain: darkMode ? '#ffffff' : '#1f2937', textSub: darkMode ? '#94a3b8' : '#6b7280', border: darkMode ? '#1e293b' : '#e5e7eb', headerBg: darkMode ? '#1e293b' : '#f8fafc' };

    const data = useMemo(() => {
        const costMap = {}; // 簡化邏輯供手機顯示
        Object.keys(marketingStats).forEach(key => costMap[key] = 0);
        return Object.entries(marketingStats).map(([name, stat]) => {
            const cost = costMap[name] || 0;
            const rate = stat.newLeads > 0 ? Math.round((stat.engagements / stat.newLeads) * 100) : 0;
            return { name, leads: stat.newLeads, deals: stat.deals, cost, rate };
        }).sort((a, b) => b.leads - a.leads);
    }, [marketingStats, projectAds]);

    if (data.length === 0) return <View style={[styles.card, { backgroundColor: theme.bg, borderColor: theme.border }]}><Text style={{ color: theme.textSub, textAlign: 'center' }}>尚無渠道數據</Text></View>;

    return (
        <View style={[styles.card, { backgroundColor: theme.bg, borderColor: theme.border }]}>
            <Text style={[styles.title, { color: theme.textMain }]}><TrendingUp color="#3b82f6" size={20}/> 渠道效益評估</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View>
                    <View style={[styles.row, styles.headerRow, { backgroundColor: theme.headerBg, borderBottomColor: theme.border }]}>
                        <Text style={[styles.cell, styles.col1, { color: theme.textSub }]}>渠道</Text>
                        <Text style={[styles.cell, styles.col2, { color: theme.textSub }]}>留電數</Text>
                        <Text style={[styles.cell, styles.col3, { color: theme.textSub }]}>成交</Text>
                        <Text style={[styles.cell, styles.col4, { color: theme.textSub }]}>接洽轉換率</Text>
                    </View>
                    {data.map((row, idx) => (
                        <View key={idx} style={[styles.row, { borderBottomColor: theme.border }]}>
                            <Text style={[styles.cell, styles.col1, { color: theme.textMain, fontWeight: 'bold' }]}>{row.name}</Text>
                            <Text style={[styles.cell, styles.col2, { color: '#3b82f6', fontWeight: 'bold' }]}>{row.leads}</Text>
                            <Text style={[styles.cell, styles.col3, { color: theme.textMain }]}>{row.deals}</Text>
                            <View style={[styles.cell, styles.col4]}>
                                <View style={[styles.badge, { backgroundColor: row.rate >= 50 ? '#dcfce7' : row.rate >= 20 ? '#dbeafe' : '#fee2e2' }]}>
                                    <Text style={{ fontSize: 10, fontWeight: 'bold', color: row.rate >= 50 ? '#16a34a' : row.rate >= 20 ? '#2563eb' : '#dc2626' }}>{row.rate}%</Text>
                                </View>
                            </View>
                        </View>
                    ))}
                </View>
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    card: { padding: 16, borderRadius: 20, borderWidth: 1, marginBottom: 16 },
    title: { fontSize: 16, fontWeight: 'bold', marginBottom: 16, flexDirection: 'row', alignItems: 'center', gap: 8 },
    row: { flexDirection: 'row', paddingVertical: 12, borderBottomWidth: 1 },
    headerRow: { paddingVertical: 8, borderTopLeftRadius: 8, borderTopRightRadius: 8 },
    cell: { fontSize: 14 },
    col1: { width: 120, paddingLeft: 8 }, col2: { width: 80, textAlign: 'center' }, col3: { width: 60, textAlign: 'center' }, col4: { width: 100, alignItems: 'center' },
    badge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12 }
});

export default ROITable;