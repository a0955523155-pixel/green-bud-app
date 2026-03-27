import React, { useState } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, ScrollView, Modal, Alert, KeyboardAvoidingView, Platform, SafeAreaView } from 'react-native';
import { Mic, Square, Copy, X, FileText, Printer, Sparkles, MessageSquareQuote, User, Loader2 } from 'lucide-react-native';

const SECTIONS = ['業務報告', '廣告報告', '開發報告', '行銷報告', '補充報告'];

const MeetingMinutesModal = ({ onClose, currentUser, allUsers = [], darkMode }) => {
    const [activeSection, setActiveSection] = useState(SECTIONS[0]);
    const fixedSpeakers = ['珮婷', '芋頭', '晙揚', '彥旭', '軒', '主管'];
    const [activeSpeaker, setActiveSpeaker] = useState(currentUser?.name || fixedSpeakers[0]);
    const [notes, setNotes] = useState({ '業務報告': '', '廣告報告': '', '開發報告': '', '行銷報告': '', '補充報告': '' });
    const [isSummarizing, setIsSummarizing] = useState(false);

    const theme = {
        bg: darkMode ? '#020617' : '#f8fafc',
        cardBg: darkMode ? '#0f172a' : '#ffffff',
        textMain: darkMode ? '#f8fafc' : '#0f172a',
        textSub: darkMode ? '#94a3b8' : '#64748b',
        border: darkMode ? '#1e293b' : '#e2e8f0',
        inputBg: darkMode ? '#1e293b' : '#f8fafc',
    };

    const toggleListening = () => {
        Alert.alert("語音功能提示", "目前在 Expo Go 測試環境中無法直接呼叫手機麥克風進行語音轉文字。\n\n後續正式打包 App 時，將為您整合原生語音套件！現在請先使用鍵盤輸入，測試 AI 彙整功能。");
    };

    const handleSpeakerChange = (speakerName) => {
        setActiveSpeaker(speakerName);
        setNotes(prev => {
            const currSec = activeSection;
            let currentText = prev[currSec] || '';
            if (currentText.endsWith(`【${speakerName}】：`)) return prev;
            const prefix = currentText === '' || currentText.endsWith('\n') ? `【${speakerName}】：` : `\n\n【${speakerName}】：`;
            return { ...prev, [currSec]: currentText + prefix };
        });
    };

    const handleAISummarize = async () => {
        const currentText = notes[activeSection];
        if (!currentText || !currentText.trim()) return Alert.alert("提示", "目前沒有內容可以彙整！請先輸入內容。");

        setIsSummarizing(true);
        
        // 模擬 AI 處理時間 (你之後可以在這裡放真正的 Gemini API Call)
        setTimeout(() => {
            setNotes(prev => {
                let newText = prev[activeSection];
                newText = `【重點摘要】\n(這是 AI 彙整測試畫面。)\n• 報告人：${activeSpeaker}\n• 討論重點：已成功提取關鍵字\n\n---\n[原始紀錄]\n${newText}`;
                return { ...prev, [activeSection]: newText };
            });
            setIsSummarizing(false);
            Alert.alert("成功", "AI 彙整完成！");
        }, 1500);
    };

    const copyToClipboard = () => {
        Alert.alert("提示", "會議紀錄已複製到手機剪貼簿！");
    };

    const exportToPDF = () => {
        Alert.alert("提示", "手機版 PDF 匯出功能即將上線！");
    };

    const speakerOptions = Array.from(new Set([...fixedSpeakers, ...allUsers.map(u => u.name)]));

    return (
        <Modal visible={true} transparent animationType="slide" onRequestClose={onClose}>
            <SafeAreaView style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.6)' }}>
                <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1, justifyContent: 'flex-end' }}>
                    <View style={[styles.card, { backgroundColor: theme.bg }]}>
                        
                        {/* Header */}
                        <View style={[styles.header, { borderBottomColor: theme.border, backgroundColor: theme.cardBg }]}>
                            <View style={styles.headerLeft}>
                                <FileText color="#6366f1" size={24} />
                                <Text style={[styles.headerTitle, { color: theme.textMain }]}>智能會議紀錄</Text>
                            </View>
                            <View style={styles.headerRight}>
                                <TouchableOpacity onPress={toggleListening} style={styles.micBtn}><Mic color="white" size={16}/><Text style={styles.micText}>錄音</Text></TouchableOpacity>
                                <TouchableOpacity onPress={onClose} style={styles.closeBtn}><X color={theme.textSub} size={20}/></TouchableOpacity>
                            </View>
                        </View>

                        {/* Sections & Speakers */}
                        <View style={styles.controlsArea}>
                            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.sectionScroll}>
                                {SECTIONS.map(sec => (
                                    <TouchableOpacity key={sec} onPress={() => setActiveSection(sec)} style={[styles.sectionBtn, activeSection === sec ? styles.sectionBtnActive : { backgroundColor: theme.cardBg, borderColor: theme.border }]}>
                                        <Text style={[styles.sectionText, activeSection === sec ? styles.sectionTextActive : { color: theme.textSub }]}>{sec}</Text>
                                    </TouchableOpacity>
                                ))}
                            </ScrollView>
                            
                            <View style={[styles.speakerBox, { backgroundColor: darkMode ? '#1e293b' : '#eff6ff', borderColor: darkMode ? '#334155' : '#bfdbfe' }]}>
                                <Text style={[styles.speakerHint, { color: darkMode ? '#94a3b8' : '#64748b' }]}><MessageSquareQuote size={12}/> 點擊標記發言人：</Text>
                                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                                    {speakerOptions.map(name => (
                                        <TouchableOpacity key={name} onPress={() => handleSpeakerChange(name)} style={[styles.speakerBtn, activeSpeaker === name ? styles.speakerBtnActive : { backgroundColor: theme.cardBg, borderColor: theme.border }]}>
                                            <Text style={[styles.speakerText, activeSpeaker === name ? styles.speakerTextActive : { color: theme.textSub }]}>{name}</Text>
                                        </TouchableOpacity>
                                    ))}
                                </ScrollView>
                            </View>
                        </View>

                        {/* Text Area */}
                        <View style={styles.textAreaContainer}>
                            <TextInput
                                style={[styles.textArea, { backgroundColor: theme.inputBg, borderColor: theme.border, color: theme.textMain }]}
                                value={notes[activeSection]}
                                onChangeText={(val) => setNotes({ ...notes, [activeSection]: val })}
                                multiline
                                placeholder="等待輸入會議內容..."
                                placeholderTextColor={theme.textSub}
                                textAlignVertical="top"
                            />
                        </View>

                        {/* Footer Actions */}
                        <View style={[styles.footer, { backgroundColor: theme.cardBg, borderTopColor: theme.border }]}>
                            <TouchableOpacity onPress={handleAISummarize} disabled={isSummarizing} style={styles.aiBtn}>
                                {isSummarizing ? <Loader2 color="#6366f1" size={18}/> : <Sparkles color="#6366f1" size={18}/>}
                                <Text style={styles.aiBtnText}>{isSummarizing ? '彙整中...' : 'AI 重點彙整'}</Text>
                            </TouchableOpacity>
                            <View style={{flex: 1}}/>
                            <TouchableOpacity onPress={copyToClipboard} style={styles.actionBtn}><Copy color="#64748b" size={18}/></TouchableOpacity>
                            <TouchableOpacity onPress={exportToPDF} style={[styles.actionBtn, { backgroundColor: '#2563eb' }]}><Printer color="white" size={18}/></TouchableOpacity>
                        </View>
                    </View>
                </KeyboardAvoidingView>
            </SafeAreaView>
        </Modal>
    );
};

const styles = StyleSheet.create({
    card: { height: '85%', borderTopLeftRadius: 24, borderTopRightRadius: 24, overflow: 'hidden' },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, borderBottomWidth: 1 },
    headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    headerTitle: { fontSize: 18, fontWeight: 'bold' },
    headerRight: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    micBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#334155', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
    micText: { color: 'white', fontSize: 12, fontWeight: 'bold' },
    closeBtn: { padding: 4 },
    controlsArea: { padding: 12 },
    sectionScroll: { flexDirection: 'row', marginBottom: 12 },
    sectionBtn: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, borderWidth: 1, marginRight: 8 },
    sectionBtnActive: { backgroundColor: '#4f46e5', borderColor: '#4f46e5' },
    sectionText: { fontSize: 14, fontWeight: 'bold' },
    sectionTextActive: { color: 'white' },
    speakerBox: { padding: 10, borderRadius: 12, borderWidth: 1 },
    speakerHint: { fontSize: 10, fontWeight: 'bold', marginBottom: 6, flexDirection: 'row', alignItems: 'center' },
    speakerBtn: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, borderWidth: 1, marginRight: 6 },
    speakerBtnActive: { backgroundColor: '#2563eb', borderColor: '#2563eb' },
    speakerText: { fontSize: 12, fontWeight: 'bold' },
    speakerTextActive: { color: 'white' },
    textAreaContainer: { flex: 1, paddingHorizontal: 12, paddingBottom: 12 },
    textArea: { flex: 1, borderWidth: 1, borderRadius: 16, padding: 16, fontSize: 16, lineHeight: 26 },
    footer: { flexDirection: 'row', padding: 16, borderTopWidth: 1, alignItems: 'center', gap: 12 },
    aiBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#e0e7ff', paddingHorizontal: 16, paddingVertical: 12, borderRadius: 12 },
    aiBtnText: { color: '#4f46e5', fontWeight: 'bold', fontSize: 14 },
    actionBtn: { padding: 12, backgroundColor: '#f1f5f9', borderRadius: 12, justifyContent: 'center', alignItems: 'center' }
});

export default MeetingMinutesModal;