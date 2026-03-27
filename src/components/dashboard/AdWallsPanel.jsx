import React, { useState } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { Monitor, Edit, Trash2, Plus, MapPin, Save, X } from 'lucide-react-native';

const AdWallsPanel = ({ adWalls = [], onAddOption, onDeleteOption, companyProjects, darkMode }) => {
    const theme = { bg: darkMode ? '#0f172a' : '#ffffff', textMain: darkMode ? '#ffffff' : '#1f2937', textSub: darkMode ? '#94a3b8' : '#6b7280', border: darkMode ? '#1e293b' : '#e5e7eb', inputBg: darkMode ? '#1e293b' : '#f9fafb' };

    const [form, setForm] = useState({ city: '高雄市', district: '', road: '', size: '', price: '', expiryDate: '', project: '', googleMapUrl: '' });
    const [isEditing, setIsEditing] = useState(false);
    const [editingItem, setEditingItem] = useState(null);

    const handleSave = () => {
        if (!form.district || !form.road) return Alert.alert("錯誤", "請填寫區域與路名");
        const newItem = { ...form, address: `${form.city}${form.district}${form.road}`, id: isEditing ? editingItem.id : Date.now() };
        if (isEditing) onDeleteOption('adWalls', editingItem);
        onAddOption('adWalls', newItem);
        resetForm();
    };

    const resetForm = () => { setForm({ city: '高雄市', district: '', road: '', size: '', price: '', expiryDate: '', project: '', googleMapUrl: '' }); setIsEditing(false); setEditingItem(null); };
    
    return (
        <View style={styles.container}>
            <View style={[styles.card, { backgroundColor: isEditing ? (darkMode ? '#431407' : '#fff7ed') : theme.bg, borderColor: isEditing ? '#ea580c' : theme.border }]}>
                <Text style={[styles.cardTitle, { color: isEditing ? '#ea580c' : theme.textMain }]}><Plus color={isEditing ? "#ea580c" : "#3b82f6"} size={20}/> {isEditing ? '編輯廣告牆' : '新增廣告牆'}</Text>
                <TextInput style={[styles.input, { backgroundColor: theme.inputBg, borderColor: theme.border, color: theme.textMain }]} value={form.district} onChangeText={t=>setForm({...form, district: t})} placeholder="區域 (如: 三民區)" placeholderTextColor={theme.textSub} />
                <TextInput style={[styles.input, { backgroundColor: theme.inputBg, borderColor: theme.border, color: theme.textMain }]} value={form.road} onChangeText={t=>setForm({...form, road: t})} placeholder="詳細位置 (如: 中正路1號)" placeholderTextColor={theme.textSub} />
                <View style={styles.row}>
                    <TextInput style={[styles.input, styles.half, { backgroundColor: theme.inputBg, borderColor: theme.border, color: theme.textMain }]} value={form.size} onChangeText={t=>setForm({...form, size: t})} placeholder="尺寸" placeholderTextColor={theme.textSub} />
                    <TextInput style={[styles.input, styles.half, { backgroundColor: theme.inputBg, borderColor: theme.border, color: theme.textMain }]} value={form.price} onChangeText={t=>setForm({...form, price: t})} placeholder="價格" placeholderTextColor={theme.textSub} />
                </View>
                <TextInput style={[styles.input, { backgroundColor: theme.inputBg, borderColor: theme.border, color: theme.textMain }]} value={form.expiryDate} onChangeText={t=>setForm({...form, expiryDate: t})} placeholder="到期日 (YYYY-MM-DD)" placeholderTextColor={theme.textSub} />
                <TextInput style={[styles.input, { backgroundColor: theme.inputBg, borderColor: theme.border, color: theme.textMain }]} value={form.project} onChangeText={t=>setForm({...form, project: t})} placeholder="綁定案場名稱" placeholderTextColor={theme.textSub} />
                <View style={styles.actionRow}>
                    {isEditing && <TouchableOpacity onPress={resetForm} style={styles.cancelBtn}><Text style={styles.cancelText}>取消</Text></TouchableOpacity>}
                    <TouchableOpacity onPress={handleSave} style={[styles.saveBtn, isEditing && {backgroundColor: '#ea580c'}]}><Save color="white" size={18}/><Text style={styles.saveText}>{isEditing ? '儲存變更' : '新增廣告牆'}</Text></TouchableOpacity>
                </View>
            </View>

            <View style={[styles.card, { backgroundColor: theme.bg, borderColor: theme.border }]}>
                <Text style={[styles.cardTitle, { color: theme.textMain }]}><Monitor color="#9333ea" size={20}/> 廣告牆列表 ({adWalls.length})</Text>
                {adWalls.map(w => {
                    const days = w.expiryDate ? Math.ceil((new Date(w.expiryDate) - new Date()) / 86400000) : 999;
                    return (
                        <View key={w.id} style={[styles.wallItem, { borderColor: theme.border }]}>
                            <View style={styles.wallInfo}>
                                <Text style={[styles.wallName, { color: theme.textMain }]}>{w.address}</Text>
                                <Text style={styles.wallDetail}>案場: {w.project||'無'} | 尺寸: {w.size||'-'} | 價格: {w.price||'-'}</Text>
                                <Text style={[styles.daysText, { color: days < 0 ? '#ef4444' : days <= 30 ? '#f97316' : '#16a34a' }]}>{w.expiryDate ? (days < 0 ? '已過期' : `剩 ${days} 天`) : '無期限'}</Text>
                            </View>
                            <View style={styles.wallActions}>
                                <TouchableOpacity onPress={() => { setForm(w); setIsEditing(true); setEditingItem(w); }}><Edit color="#3b82f6" size={18}/></TouchableOpacity>
                                <TouchableOpacity onPress={() => Alert.alert('確認', '刪除？', [{text:'取消'}, {text:'刪除', onPress:()=>onDeleteOption('adWalls', w)}])}><Trash2 color="#ef4444" size={18}/></TouchableOpacity>
                            </View>
                        </View>
                    );
                })}
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { gap: 16 }, card: { padding: 16, borderRadius: 20, borderWidth: 1 },
    cardTitle: { fontSize: 16, fontWeight: 'bold', marginBottom: 16, flexDirection: 'row', alignItems: 'center' },
    input: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 12, height: 44, marginBottom: 12 },
    row: { flexDirection: 'row', gap: 12 }, half: { flex: 1 },
    actionRow: { flexDirection: 'row', gap: 12, marginTop: 8 },
    cancelBtn: { flex: 1, backgroundColor: '#e5e7eb', paddingVertical: 12, borderRadius: 12, alignItems: 'center' },
    cancelText: { color: '#4b5563', fontWeight: 'bold' },
    saveBtn: { flex: 2, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8, backgroundColor: '#2563eb', paddingVertical: 12, borderRadius: 12 },
    saveText: { color: 'white', fontWeight: 'bold' },
    wallItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1 },
    wallInfo: { flex: 1 }, wallName: { fontSize: 16, fontWeight: 'bold' },
    wallDetail: { fontSize: 12, color: '#6b7280', marginVertical: 4 },
    daysText: { fontSize: 12, fontWeight: 'bold' }, wallActions: { flexDirection: 'row', gap: 16 }
});

export default AdWallsPanel;