import React, { useState } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, ScrollView, Modal, Platform, KeyboardAvoidingView, Alert, Linking } from 'react-native';
import { X, Phone, MapPin, Wrench, Plus, Trash2, Edit, Save, XCircle, FileText } from 'lucide-react-native';

const VendorDetailModal = ({ vendor, onClose, onAddNote, onDeleteNote, onEditNote, currentUser, isAdmin, darkMode }) => {
    const [noteContent, setNoteContent] = useState('');
    const [editingId, setEditingId] = useState(null);
    const [editText, setEditText] = useState('');

    const theme = {
        bg: darkMode ? '#020617' : '#f8fafc',
        cardBg: darkMode ? '#0f172a' : '#ffffff',
        textMain: darkMode ? '#f8fafc' : '#0f172a',
        textSub: darkMode ? '#94a3b8' : '#64748b',
        border: darkMode ? '#1e293b' : '#e2e8f0',
        inputBg: darkMode ? '#1e293b' : '#f8fafc',
    };

    if (!vendor) return null;

    const vendorNotes = (vendor.notes || []).filter(n => n.type === 'vendor');

    const handleCall = () => {
        if (vendor.phone) Linking.openURL(`tel:${vendor.phone}`);
    };

    const handleAdd = () => {
        if (!noteContent.trim()) return Alert.alert("提示", "請輸入紀錄內容");
        onAddNote(vendor.id, noteContent, 'vendor');
        setNoteContent('');
    };

    const startEdit = (note) => { setEditingId(note.id); setEditText(note.content); };
    const saveEdit = (note) => {
        if (!editText.trim()) return;
        onEditNote(vendor.id, note, editText, 'vendor');
        setEditingId(null);
    };

    const promptDelete = (note) => {
        Alert.alert("確定刪除此紀錄？", note.content.substring(0, 20) + "...", [
            { text: "取消", style: "cancel" },
            { text: "刪除", style: "destructive", onPress: () => onDeleteNote(vendor.id, note, 'vendor') }
        ]);
    };

    return (
        <Modal visible={!!vendor} transparent={true} animationType="slide" onRequestClose={onClose}>
            <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.overlay}>
                <View style={[styles.modalCard, { backgroundColor: theme.bg, borderColor: theme.border }]}>
                    
                    {/* Header */}
                    <View style={[styles.header, { backgroundColor: theme.cardBg, borderBottomColor: theme.border }]}>
                        <View style={styles.headerLeft}>
                            <Text style={[styles.headerTitle, { color: theme.textMain }]} numberOfLines={1}>{vendor.name}</Text>
                            {vendor.industry && (
                                <View style={styles.industryBadge}>
                                    <Text style={styles.industryText}>{vendor.industry}</Text>
                                </View>
                            )}
                        </View>
                        <TouchableOpacity onPress={onClose} style={styles.closeBtn}><X color={theme.textSub} size={24}/></TouchableOpacity>
                    </View>

                    <ScrollView style={styles.content} contentContainerStyle={{ padding: 16 }}>
                        
                        {/* 1. 廠商基本資料區 */}
                        <View style={styles.infoSection}>
                            <View style={styles.phoneRow}>
                                <Phone color="#3b82f6" size={20} />
                                <Text style={[styles.phoneText, { color: theme.textMain }]}>{vendor.phone || '無電話'}</Text>
                                {vendor.phone && (
                                    <TouchableOpacity onPress={handleCall} style={styles.callBtn}>
                                        <Text style={styles.callBtnText}>撥打</Text>
                                    </TouchableOpacity>
                                )}
                            </View>
                            <View style={styles.addressRow}>
                                <MapPin color={theme.textSub} size={16} />
                                <Text style={[styles.addressText, { color: theme.textSub }]}>{vendor.reqRegion || vendor.address || '無地址資訊'}</Text>
                            </View>
                            
                            <View style={[styles.serviceBox, { backgroundColor: darkMode ? '#3b0764' : '#faf5ff', borderColor: darkMode ? '#581c87' : '#f3e8ff' }]}>
                                <View style={styles.serviceTitleRow}>
                                    <Wrench color="#9333ea" size={14} />
                                    <Text style={styles.serviceTitle}>服務項目 / 廠商資訊</Text>
                                </View>
                                <Text style={[styles.serviceText, { color: darkMode ? '#e9d5ff' : '#4c1d95' }]}>
                                    {vendor.vendorInfo || "未填寫服務項目"}
                                </Text>
                            </View>
                        </View>

                        {/* 2. 記事本區 */}
                        <View style={styles.notesSection}>
                            <View style={styles.notesTitleRow}>
                                <FileText color={theme.textSub} size={16} />
                                <Text style={[styles.notesTitle, { color: theme.textSub }]}>廠商工作紀錄 ({vendorNotes.length})</Text>
                            </View>

                            <View style={styles.inputRow}>
                                <TextInput 
                                    style={[styles.input, { backgroundColor: theme.inputBg, borderColor: theme.border, color: theme.textMain }]}
                                    value={noteContent}
                                    onChangeText={setNoteContent}
                                    placeholder="新增廠商紀錄..."
                                    placeholderTextColor={theme.textSub}
                                />
                                <TouchableOpacity onPress={handleAdd} style={styles.addBtn}>
                                    <Plus color="white" size={24} />
                                </TouchableOpacity>
                            </View>

                            <View style={styles.notesList}>
                                {vendorNotes.length === 0 ? (
                                    <View style={[styles.emptyNotes, { borderColor: theme.border }]}>
                                        <Text style={{ color: theme.textSub, fontSize: 14 }}>尚無紀錄</Text>
                                    </View>
                                ) : (
                                    [...vendorNotes].reverse().map((note) => (
                                        <View key={note.id} style={[styles.noteCard, { backgroundColor: theme.cardBg, borderColor: theme.border }]}>
                                            {editingId === note.id ? (
                                                <View>
                                                    <TextInput 
                                                        style={[styles.editInput, { backgroundColor: theme.inputBg, borderColor: theme.border, color: theme.textMain }]}
                                                        value={editText}
                                                        onChangeText={setEditText}
                                                        multiline
                                                    />
                                                    <View style={styles.editActions}>
                                                        <TouchableOpacity onPress={() => setEditingId(null)} style={styles.cancelEditBtn}><XCircle color={theme.textSub} size={16}/></TouchableOpacity>
                                                        <TouchableOpacity onPress={() => saveEdit(note)} style={styles.saveEditBtn}><Save color="white" size={14}/><Text style={styles.saveEditText}>儲存</Text></TouchableOpacity>
                                                    </View>
                                                </View>
                                            ) : (
                                                <>
                                                    <View style={styles.noteHeader}>
                                                        <Text style={styles.noteAuthor}>{note.author}</Text>
                                                        <Text style={styles.noteDate}>{note.date}</Text>
                                                    </View>
                                                    <Text style={[styles.noteContentText, { color: theme.textMain }]}>{note.content}</Text>
                                                    
                                                    {(currentUser?.name === note.author || isAdmin) && (
                                                        <View style={[styles.noteActions, { borderTopColor: theme.border }]}>
                                                            <TouchableOpacity onPress={() => startEdit(note)} style={styles.actionBtn}><Edit color={theme.textSub} size={14}/></TouchableOpacity>
                                                            <TouchableOpacity onPress={() => promptDelete(note)} style={styles.actionBtn}><Trash2 color="#ef4444" size={14}/></TouchableOpacity>
                                                        </View>
                                                    )}
                                                </>
                                            )}
                                        </View>
                                    ))
                                )}
                            </View>
                        </View>

                    </ScrollView>
                </View>
            </KeyboardAvoidingView>
        </Modal>
    );
};

const styles = StyleSheet.create({
    overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' },
    modalCard: { height: '85%', borderTopLeftRadius: 24, borderTopRightRadius: 24, overflow: 'hidden', borderWidth: 1 },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, borderBottomWidth: 1 },
    headerLeft: { flexDirection: 'row', alignItems: 'center', flex: 1, gap: 8 },
    headerTitle: { fontSize: 20, fontWeight: '900', flexShrink: 1 },
    industryBadge: { backgroundColor: '#f3e8ff', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
    industryText: { color: '#9333ea', fontSize: 12, fontWeight: 'bold' },
    closeBtn: { padding: 4 },
    content: { flex: 1 },
    infoSection: { marginBottom: 24, gap: 12 },
    phoneRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    phoneText: { fontSize: 20, fontWeight: 'bold', fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace' },
    callBtn: { backgroundColor: '#dcfce7', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, marginLeft: 'auto' },
    callBtnText: { color: '#166534', fontSize: 12, fontWeight: 'bold' },
    addressRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
    addressText: { fontSize: 14, flex: 1 },
    serviceBox: { padding: 12, borderRadius: 12, borderWidth: 1, marginTop: 8 },
    serviceTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 6 },
    serviceTitle: { fontSize: 12, fontWeight: 'bold', color: '#9333ea' },
    serviceText: { fontSize: 14, lineHeight: 20 },
    notesSection: { flex: 1 },
    notesTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 12 },
    notesTitle: { fontSize: 14, fontWeight: 'bold' },
    inputRow: { flexDirection: 'row', gap: 8, marginBottom: 16 },
    input: { flex: 1, borderWidth: 1, borderRadius: 12, paddingHorizontal: 16, height: 48, fontSize: 15 },
    addBtn: { width: 48, height: 48, backgroundColor: '#9333ea', borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
    notesList: { gap: 12 },
    emptyNotes: { padding: 30, alignItems: 'center', borderWidth: 1, borderStyle: 'dashed', borderRadius: 16 },
    noteCard: { padding: 16, borderRadius: 16, borderWidth: 1 },
    noteHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
    noteAuthor: { fontSize: 12, fontWeight: 'bold', color: '#9333ea' },
    noteDate: { fontSize: 11, color: '#94a3b8' },
    noteContentText: { fontSize: 15, lineHeight: 22 },
    noteActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 16, paddingTop: 12, borderTopWidth: 1, borderStyle: 'dashed', marginTop: 12 },
    actionBtn: { padding: 4 },
    editInput: { borderWidth: 1, borderRadius: 8, padding: 8, minHeight: 60, fontSize: 14, marginBottom: 8 },
    editActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 8 },
    cancelEditBtn: { padding: 8, backgroundColor: '#f1f5f9', borderRadius: 6 },
    saveEditBtn: { paddingHorizontal: 12, paddingVertical: 8, backgroundColor: '#16a34a', borderRadius: 6, flexDirection: 'row', alignItems: 'center', gap: 4 },
    saveEditText: { color: 'white', fontSize: 12, fontWeight: 'bold' }
});

export default VendorDetailModal;