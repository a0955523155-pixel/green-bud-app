import React, { useState } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, Alert, Platform } from 'react-native';
import { Plus, Edit, Trash2, FileText } from 'lucide-react-native';

const NotesTab = ({ 
    customer, currentUser, isAdmin, onAddNote, onDeleteNote, onEditNote, 
    darkMode, activeNoteTab, setActiveNoteTab, isVendorIdentity, viewMode 
}) => {
    const [noteContent, setNoteContent] = useState('');

    const theme = {
        cardBg: darkMode ? '#0f172a' : '#ffffff',
        border: darkMode ? '#1e293b' : '#e2e8f0',
        textMain: darkMode ? '#f8fafc' : '#0f172a',
        textSub: darkMode ? '#94a3b8' : '#64748b',
        inputBg: darkMode ? '#1e293b' : '#f8fafc',
        vendorBg: darkMode ? 'rgba(88, 28, 135, 0.2)' : '#faf5ff',
    };

    const notesDisplay = (customer.notes || []).filter(note => {
        if (viewMode === 'vendor') return note.type === 'vendor';
        if (activeNoteTab === 'vendor') return note.type === 'vendor';
        return note.type !== 'vendor';
    });

    const handleAddSubmit = () => { 
        if (!noteContent.trim()) {
            Alert.alert("提示", "請輸入紀錄內容");
            return;
        }
        const finalType = viewMode === 'vendor' ? 'vendor' : activeNoteTab;
        onAddNote(customer.id, noteContent, finalType); 
        setNoteContent(''); 
    };

    const promptDelete = (note) => { 
        Alert.alert(
            "確定刪除此紀錄？",
            `"${note.content.substring(0, 20)}..."`,
            [
                { text: "取消", style: "cancel" },
                { 
                    text: "確認刪除", 
                    style: "destructive",
                    onPress: () => {
                        const finalType = viewMode === 'vendor' ? 'vendor' : activeNoteTab;
                        onDeleteNote(customer.id, note, finalType);
                    }
                }
            ]
        );
    };

    const promptEdit = (note) => {
        Alert.prompt(
            "編輯紀錄",
            "請修改您的內容",
            [
                { text: "取消", style: "cancel" },
                { 
                    text: "儲存", 
                    onPress: (newText) => {
                        if(newText.trim()) {
                            const finalType = viewMode === 'vendor' ? 'vendor' : activeNoteTab;
                            onEditNote(customer.id, note, newText, finalType);
                        }
                    }
                }
            ],
            'plain-text',
            note.content
        );
    };

    return (
        <View style={styles.container}>
            {/* 標題與切換鈕 */}
            <View style={styles.headerRow}>
                <View style={styles.titleRow}>
                    <FileText color={activeNoteTab === 'vendor' ? '#9333ea' : '#3b82f6'} size={20} />
                    <Text style={[styles.titleText, { color: theme.textMain }]}>
                        {viewMode === 'vendor' ? '廠商工作紀錄' : (activeNoteTab === 'client' ? '客戶回報紀錄' : '廠商紀錄')}
                    </Text>
                </View>

                {viewMode === 'client' && isVendorIdentity && (
                    <View style={[styles.switcher, { backgroundColor: theme.border }]}>
                        <TouchableOpacity onPress={() => setActiveNoteTab('client')} style={[styles.switchBtn, activeNoteTab === 'client' && styles.switchActive]}>
                            <Text style={[styles.switchText, activeNoteTab === 'client' && { color: '#2563eb' }]}>客戶</Text>
                        </TouchableOpacity>
                        <TouchableOpacity onPress={() => setActiveNoteTab('vendor')} style={[styles.switchBtn, activeNoteTab === 'vendor' && styles.switchActive]}>
                            <Text style={[styles.switchText, activeNoteTab === 'vendor' && { color: '#9333ea' }]}>廠商</Text>
                        </TouchableOpacity>
                    </View>
                )}
            </View>

            {/* 新增輸入框 */}
            <View style={styles.inputRow}>
                <TextInput 
                    style={[styles.input, { backgroundColor: theme.inputBg, borderColor: theme.border, color: theme.textMain }]}
                    value={noteContent}
                    onChangeText={setNoteContent}
                    placeholder={viewMode === 'vendor' ? "輸入廠商工作紀錄..." : (activeNoteTab === 'client' ? "輸入客戶回報內容..." : "輸入廠商工作紀錄...")}
                    placeholderTextColor={theme.textSub}
                    multiline
                />
                <TouchableOpacity onPress={handleAddSubmit} style={[styles.addBtn, { backgroundColor: activeNoteTab === 'vendor' ? '#9333ea' : '#2563eb' }]}>
                    <Plus color="white" size={24} />
                </TouchableOpacity>
            </View>

            {/* 紀錄列表 */}
            <View style={styles.listContainer}>
                {notesDisplay.length === 0 ? (
                    <View style={[styles.emptyBox, { borderColor: theme.border }]}>
                        <Text style={{ color: theme.textSub }}>尚無紀錄</Text>
                    </View>
                ) : (
                    [...notesDisplay].reverse().map((note, idx) => (
                        <View key={note.id || idx} style={[styles.noteCard, { backgroundColor: note.type === 'vendor' ? theme.vendorBg : theme.cardBg, borderColor: note.type === 'vendor' ? '#e9d5ff' : theme.border }]}>
                            <View style={styles.noteHeader}>
                                <Text style={[styles.noteAuthor, { color: note.type === 'vendor' ? '#9333ea' : '#2563eb' }]}>{note.author}</Text>
                                <Text style={styles.noteDate}>{note.date}</Text>
                            </View>
                            <Text style={[styles.noteContent, { color: theme.textMain }]}>{note.content}</Text>
                            
                            {(currentUser?.name === note.author || isAdmin) && (
                                <View style={[styles.noteActions, { borderTopColor: theme.border }]}>
                                    <TouchableOpacity onPress={() => promptEdit(note)} style={styles.actionBtn}>
                                        <Edit color={theme.textSub} size={14} />
                                        <Text style={[styles.actionText, { color: theme.textSub }]}>編輯</Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity onPress={() => promptDelete(note)} style={styles.actionBtn}>
                                        <Trash2 color="#ef4444" size={14} />
                                        <Text style={styles.actionTextRed}>刪除</Text>
                                    </TouchableOpacity>
                                </View>
                            )}
                        </View>
                    ))
                )}
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { paddingBottom: 24 },
    headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
    titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    titleText: { fontSize: 16, fontWeight: 'bold' },
    switcher: { flexDirection: 'row', padding: 2, borderRadius: 8 },
    switchBtn: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 6 },
    switchActive: { backgroundColor: 'white', shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 2, elevation: 2 },
    switchText: { fontSize: 12, fontWeight: 'bold', color: '#64748b' },
    inputRow: { flexDirection: 'row', gap: 8, marginBottom: 20 },
    input: { flex: 1, borderWidth: 1, borderRadius: 12, paddingHorizontal: 16, paddingTop: 12, paddingBottom: 12, minHeight: 48, maxHeight: 100 },
    addBtn: { width: 48, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
    listContainer: { gap: 12 },
    emptyBox: { padding: 30, alignItems: 'center', borderWidth: 1, borderStyle: 'dashed', borderRadius: 16 },
    noteCard: { padding: 16, borderRadius: 16, borderWidth: 1 },
    noteHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
    noteAuthor: { fontSize: 12, fontWeight: 'bold' },
    noteDate: { fontSize: 12, color: '#94a3b8' },
    noteContent: { fontSize: 14, lineHeight: 20 },
    noteActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 16, mt: 12, paddingTop: 12, borderTopWidth: 1, marginTop: 12 },
    actionBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
    actionText: { fontSize: 12 },
    actionTextRed: { fontSize: 12, color: '#ef4444' }
});

export default NotesTab;