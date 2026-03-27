import React, { useState } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { Calendar, Users, ArrowUp, ArrowDown, Save, RefreshCw } from 'lucide-react-native';

const ShiftPanel = ({ allUsers, shiftSettings, onSaveSettings, darkMode }) => {
    const [roster, setRoster] = useState(allUsers.map(u => u.name));
    const theme = { bg: darkMode ? '#0f172a' : '#ffffff', textMain: darkMode ? '#ffffff' : '#1f2937', textSub: darkMode ? '#94a3b8' : '#6b7280', border: darkMode ? '#1e293b' : '#e5e7eb', cardBg: darkMode ? '#1e293b' : '#f8fafc' };

    const moveUser = (idx, dir) => {
        const newRoster = [...roster];
        if (dir === 'up' && idx > 0) [newRoster[idx], newRoster[idx - 1]] = [newRoster[idx - 1], newRoster[idx]];
        else if (dir === 'down' && idx < newRoster.length - 1) [newRoster[idx], newRoster[idx + 1]] = [newRoster[idx + 1], newRoster[idx]];
        setRoster(newRoster);
    };

    return (
        <View style={styles.container}>
            <View style={[styles.card, { backgroundColor: theme.bg, borderColor: theme.border }]}>
                <Text style={[styles.title, { color: theme.textMain }]}><Users color="#3b82f6" size={20}/> 值班順序調整</Text>
                <ScrollView style={{ maxHeight: 300 }}>
                    {roster.map((name, idx) => (
                        <View key={name} style={[styles.userRow, { backgroundColor: theme.cardBg, borderColor: theme.border }]}>
                            <Text style={[styles.userName, { color: theme.textMain }]}><Text style={styles.idxText}>{idx + 1}. </Text>{name}</Text>
                            <View style={styles.actions}>
                                <TouchableOpacity onPress={() => moveUser(idx, 'up')} style={styles.btn}><ArrowUp color="#6b7280" size={18}/></TouchableOpacity>
                                <TouchableOpacity onPress={() => moveUser(idx, 'down')} style={styles.btn}><ArrowDown color="#6b7280" size={18}/></TouchableOpacity>
                            </View>
                        </View>
                    ))}
                </ScrollView>
                <TouchableOpacity onPress={() => onSaveSettings({ roster })} style={styles.saveBtn}>
                    <Save color="white" size={18}/><Text style={styles.saveText}>儲存排班設定</Text>
                </TouchableOpacity>
            </View>
            <View style={styles.noteBox}>
                <Text style={styles.noteText}>* 手機版暫不提供班表預覽與匯出，完整排班表請至電腦版網頁查看。</Text>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { gap: 16 }, card: { padding: 16, borderRadius: 20, borderWidth: 1 },
    title: { fontSize: 16, fontWeight: 'bold', marginBottom: 16, flexDirection: 'row', alignItems: 'center', gap: 8 },
    userRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 12, borderRadius: 12, borderWidth: 1, marginBottom: 8 },
    userName: { fontSize: 16, fontWeight: 'bold' }, idxText: { color: '#9ca3af' },
    actions: { flexDirection: 'row', gap: 8 }, btn: { padding: 4 },
    saveBtn: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8, backgroundColor: '#2563eb', paddingVertical: 12, borderRadius: 12, marginTop: 16 },
    saveText: { color: 'white', fontWeight: 'bold' },
    noteBox: { padding: 16, alignItems: 'center' }, noteText: { color: '#9ca3af', fontSize: 12, textAlign: 'center' }
});

export default ShiftPanel;