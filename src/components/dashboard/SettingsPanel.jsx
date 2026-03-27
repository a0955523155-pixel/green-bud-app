import React, { useState } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, ScrollView, Switch } from 'react-native';
import { Megaphone, Save, Tag, Plus, Trash2, Users } from 'lucide-react-native';

const SettingsPanel = ({ appSettings, onAddOption, onDeleteOption, tempAnnouncement, setTempAnnouncement, onSaveAnnouncement, darkMode }) => {
    const [newSource, setNewSource] = useState('');
    const theme = { bg: darkMode ? '#0f172a' : '#ffffff', textMain: darkMode ? '#ffffff' : '#1f2937', textSub: darkMode ? '#94a3b8' : '#6b7280', border: darkMode ? '#1e293b' : '#e5e7eb', inputBg: darkMode ? '#1e293b' : '#f9fafb' };

    return (
        <View style={styles.container}>
            {/* 跑馬燈 */}
            <View style={[styles.card, { backgroundColor: theme.bg, borderColor: theme.border }]}>
                <Text style={[styles.title, { color: theme.textMain }]}><Megaphone color="#f97316" size={20}/> 跑馬燈公告</Text>
                <TextInput style={[styles.input, { backgroundColor: theme.inputBg, borderColor: theme.border, color: theme.textMain }]} value={tempAnnouncement.content} onChangeText={t=>setTempAnnouncement({...tempAnnouncement, content: t})} placeholder="輸入公告內容..." placeholderTextColor={theme.textSub} />
                <View style={styles.switchRow}>
                    <Text style={{ color: theme.textMain, fontWeight: 'bold' }}>啟用公告</Text>
                    <Switch value={tempAnnouncement.active} onValueChange={v=>setTempAnnouncement({...tempAnnouncement, active: v})} />
                </View>
                <TouchableOpacity onPress={onSaveAnnouncement} style={styles.saveBtn}><Save color="white" size={18}/><Text style={styles.saveText}>儲存公告</Text></TouchableOpacity>
            </View>

            {/* 客戶來源 */}
            <View style={[styles.card, { backgroundColor: theme.bg, borderColor: theme.border }]}>
                <Text style={[styles.title, { color: theme.textMain }]}><Tag color="#3b82f6" size={20}/> 來源選項管理</Text>
                <View style={styles.inputRow}>
                    <TextInput style={[styles.input, { flex: 1, marginBottom: 0, backgroundColor: theme.inputBg, color: theme.textMain, borderColor: theme.border }]} value={newSource} onChangeText={setNewSource} placeholder="新增來源..." placeholderTextColor={theme.textSub} />
                    <TouchableOpacity onPress={() => { if(newSource) { onAddOption('sources', newSource); setNewSource(''); } }} style={styles.addBtn}><Plus color="white" size={20}/></TouchableOpacity>
                </View>
                <View style={styles.tagsContainer}>
                    {(appSettings.sources || []).map((src, idx) => (
                        <View key={idx} style={[styles.tag, { backgroundColor: theme.inputBg, borderColor: theme.border }]}>
                            <Text style={{ color: theme.textMain, fontSize: 12 }}>{src}</Text>
                            <TouchableOpacity onPress={() => onDeleteOption('sources', src)}><Trash2 color="#ef4444" size={12}/></TouchableOpacity>
                        </View>
                    ))}
                </View>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { gap: 16, paddingBottom: 20 }, card: { padding: 16, borderRadius: 20, borderWidth: 1 },
    title: { fontSize: 16, fontWeight: 'bold', marginBottom: 16, flexDirection: 'row', alignItems: 'center' },
    input: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 12, height: 44, marginBottom: 12 },
    switchRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
    saveBtn: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8, backgroundColor: '#f97316', paddingVertical: 12, borderRadius: 12 },
    saveText: { color: 'white', fontWeight: 'bold' },
    inputRow: { flexDirection: 'row', gap: 8, marginBottom: 12 },
    addBtn: { width: 44, height: 44, backgroundColor: '#3b82f6', borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
    tagsContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    tag: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8, borderWidth: 1 }
});

export default SettingsPanel;