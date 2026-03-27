import React from 'react';
import { StyleSheet, Text, View, ScrollView } from 'react-native';
import { Award } from 'lucide-react-native';

const RankingList = ({ agents = [], darkMode }) => {
    const theme = { bg: darkMode ? '#0f172a' : '#ffffff', textMain: darkMode ? '#ffffff' : '#1f2937', border: darkMode ? '#1e293b' : '#f3f4f6', itemBg: darkMode ? '#1e293b' : '#f9fafb' };

    return (
        <View style={[styles.container, { backgroundColor: theme.bg, borderColor: theme.border }]}>
            <View style={styles.header}>
                <Award color="#f59e0b" size={20} />
                <Text style={[styles.title, { color: theme.textMain }]}>業務排行榜</Text>
            </View>
            <ScrollView style={styles.list} showsVerticalScrollIndicator={false}>
                {agents.map((agent, idx) => (
                    <View key={idx} style={[styles.item, { backgroundColor: theme.itemBg }]}>
                        <View style={styles.left}>
                            <View style={[styles.rankBadge, idx < 3 ? styles.topRank : styles.normalRank]}>
                                <Text style={[styles.rankText, idx < 3 ? { color: '#78350f' } : { color: '#4b5563' }]}>{idx + 1}</Text>
                            </View>
                            <Text style={[styles.name, { color: theme.textMain }]}>{agent.name}</Text>
                        </View>
                        <Text style={styles.commission}>${Number(agent.commission || 0).toLocaleString()}</Text>
                    </View>
                ))}
                {agents.length === 0 && <Text style={{ textAlign: 'center', color: '#9ca3af', marginTop: 20 }}>尚無業績資料</Text>}
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, padding: 20, borderRadius: 24, borderWidth: 1, maxHeight: 350 },
    header: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 16 },
    title: { fontSize: 16, fontWeight: 'bold' },
    list: { flex: 1 },
    item: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 12, borderRadius: 12, marginBottom: 8 },
    left: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    rankBadge: { w: 28, height: 28, borderRadius: 14, justifyContent: 'center', alignItems: 'center' },
    topRank: { backgroundColor: '#facc15', shadowColor: '#facc15', shadowOpacity: 0.5, shadowRadius: 4, elevation: 2 },
    normalRank: { backgroundColor: '#e5e7eb' },
    rankText: { fontSize: 12, fontWeight: '900' },
    name: { fontSize: 15, fontWeight: 'bold' },
    commission: { fontSize: 16, fontWeight: 'bold', color: '#2563eb', fontFamily: 'monospace' }
});

export default RankingList;