import React, { useState, useMemo } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, ScrollView, Modal } from 'react-native';
import { BellRing, X, Eye, CheckCircle, ChevronDown, ChevronRight } from 'lucide-react-native';

const NotificationModal = ({ notifications, onClose, onQuickUpdate, onView, darkMode }) => {
    const [expandB, setExpandB] = useState(false);
    const [expandC, setExpandC] = useState(false);

    const processedGroups = useMemo(() => {
        const groups = { A: [], B: [], C: [] };
        (notifications || []).forEach(item => {
            if (item.type === 'contact') {
                if (item.level === 'A') groups.A.push(item);
                else if (item.level === 'B') groups.B.push(item);
                else groups.C.push(item);
            } else {
                groups.A.push(item); // 急件類歸在 A
            }
        });
        const sortItems = (items) => items.sort((a, b) => b.days - a.days);
        return { A: sortItems(groups.A), B: sortItems(groups.B), C: sortItems(groups.C) };
    }, [notifications]);

    const theme = {
        bg: darkMode ? '#020617' : '#f8fafc',
        cardBg: darkMode ? '#0f172a' : '#ffffff',
        textMain: darkMode ? '#f8fafc' : '#1f2937',
        textSub: darkMode ? '#94a3b8' : '#6b7280',
        border: darkMode ? '#1e293b' : '#e5e7eb',
    };

    const renderItem = (item, idx) => (
        <View key={`${item.id}-${idx}`} style={[styles.itemCard, { backgroundColor: theme.cardBg, borderColor: theme.border }]}>
            <View style={styles.itemInfo}>
                <View style={styles.itemHeader}>
                    {item.type === 'contact' ? (
                        <View style={[styles.badge, { backgroundColor: item.level==='A'?'#fee2e2':item.level==='B'?'#fef3c7':'#f1f5f9' }]}>
                            <Text style={[styles.badgeText, { color: item.level==='A'?'#dc2626':item.level==='B'?'#d97706':'#475569' }]}>{item.level || 'C'}級</Text>
                        </View>
                    ) : (
                        <View style={[styles.badge, { backgroundColor: '#f3e8ff' }]}><Text style={[styles.badgeText, { color: '#9333ea' }]}>急件</Text></View>
                    )}
                    <Text style={[styles.itemTitle, { color: theme.textMain }]}>{item.type === 'contact' ? (item.reason || '需聯繫') : (item.type === 'commission' ? '委託即將到期' : '代書款項期限')}</Text>
                </View>
                <Text style={[styles.itemName, { color: theme.textMain }]}>{item.name} <Text style={{fontSize: 12, fontWeight: 'normal'}}>({item.category})</Text></Text>
                {item.type === 'payment' && <Text style={styles.itemSubDetail}>項目: {item.itemName}</Text>}
                {item.type === 'contact' ? (
                    <Text style={styles.redText}>上次聯繫：{item.lastDate} (已過 {item.days} 天)</Text>
                ) : (
                    <Text style={styles.orangeText}>期限：{item.date} (剩 {item.days} 天)</Text>
                )}
            </View>
            <View style={styles.itemActions}>
                <TouchableOpacity onPress={() => onView(item.id)} style={styles.actionBtnBlue}><Eye color="#1d4ed8" size={14}/><Text style={styles.actionBtnTextBlue}>查看</Text></TouchableOpacity>
                <TouchableOpacity onPress={() => onQuickUpdate(item)} style={styles.actionBtnGreen}><CheckCircle color="#15803d" size={14}/><Text style={styles.actionBtnTextGreen}>完成</Text></TouchableOpacity>
            </View>
        </View>
    );

    return (
        <Modal visible={true} transparent animationType="slide" onRequestClose={onClose}>
            <View style={styles.overlay}>
                <View style={[styles.modalContainer, { backgroundColor: theme.bg }]}>
                    <View style={styles.header}>
                        <View style={styles.headerLeft}>
                            <BellRing color="white" size={24} />
                            <Text style={styles.headerTitle}>待辦與聯繫提醒 ({notifications?.length || 0})</Text>
                        </View>
                        <TouchableOpacity onPress={onClose} style={styles.closeBtn}><X color="white" size={20}/></TouchableOpacity>
                    </View>
                    
                    <ScrollView style={styles.content} contentContainerStyle={{ padding: 16 }}>
                        <View style={styles.section}>
                            <View style={styles.sectionHeader}><View style={styles.sectionBadgeRed}><Text style={styles.sectionBadgeTextRed}>A</Text></View><Text style={[styles.sectionTitle, { color: theme.textMain }]}>重要與 A 級 ({processedGroups.A.length})</Text></View>
                            {processedGroups.A.length > 0 ? processedGroups.A.map((item, idx) => renderItem(item, idx)) : <Text style={styles.emptyText}>無待辦事項</Text>}
                        </View>

                        {processedGroups.B.length > 0 && (
                            <View style={styles.section}>
                                <TouchableOpacity onPress={() => setExpandB(!expandB)} style={styles.collapseBtn}>
                                    <View style={styles.sectionHeader}><View style={styles.sectionBadgeYellow}><Text style={styles.sectionBadgeTextYellow}>B</Text></View><Text style={[styles.sectionTitle, { color: theme.textMain }]}>B 級客戶 ({processedGroups.B.length})</Text></View>
                                    {expandB ? <ChevronDown color={theme.textSub} size={20}/> : <ChevronRight color={theme.textSub} size={20}/>}
                                </TouchableOpacity>
                                {expandB && processedGroups.B.map((item, idx) => renderItem(item, idx))}
                            </View>
                        )}

                        {processedGroups.C.length > 0 && (
                            <View style={styles.section}>
                                <TouchableOpacity onPress={() => setExpandC(!expandC)} style={styles.collapseBtn}>
                                    <View style={styles.sectionHeader}><View style={styles.sectionBadgeGray}><Text style={styles.sectionBadgeTextGray}>C</Text></View><Text style={[styles.sectionTitle, { color: theme.textMain }]}>C 級客戶 ({processedGroups.C.length})</Text></View>
                                    {expandC ? <ChevronDown color={theme.textSub} size={20}/> : <ChevronRight color={theme.textSub} size={20}/>}
                                </TouchableOpacity>
                                {expandC && processedGroups.C.map((item, idx) => renderItem(item, idx))}
                            </View>
                        )}
                    </ScrollView>
                </View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', padding: 16 },
    modalContainer: { width: '100%', maxHeight: '85%', borderRadius: 24, overflow: 'hidden', borderWidth: 2, borderColor: '#ef4444' },
    header: { backgroundColor: '#ef4444', padding: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    headerTitle: { color: 'white', fontSize: 18, fontWeight: 'bold' },
    closeBtn: { padding: 4, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 20 },
    content: { flex: 1 },
    section: { marginBottom: 16 },
    sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingBottom: 8, borderBottomWidth: 1, borderBottomColor: '#e5e7eb', marginBottom: 8 },
    sectionBadgeRed: { backgroundColor: '#fee2e2', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 }, sectionBadgeTextRed: { color: '#dc2626', fontWeight: '900' },
    sectionBadgeYellow: { backgroundColor: '#fef3c7', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 }, sectionBadgeTextYellow: { color: '#d97706', fontWeight: '900' },
    sectionBadgeGray: { backgroundColor: '#f1f5f9', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 }, sectionBadgeTextGray: { color: '#475569', fontWeight: '900' },
    sectionTitle: { fontSize: 16, fontWeight: 'bold' },
    collapseBtn: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    emptyText: { textAlign: 'center', color: '#9ca3af', marginVertical: 10 },
    itemCard: { flexDirection: 'row', justifyContent: 'space-between', padding: 12, borderRadius: 16, borderWidth: 1, marginBottom: 8 },
    itemInfo: { flex: 1, paddingRight: 8 },
    itemHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },
    badge: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 10 },
    badgeText: { fontSize: 10, fontWeight: 'bold' },
    itemTitle: { fontSize: 14, fontWeight: 'bold' },
    itemName: { fontSize: 13, fontWeight: 'bold', marginBottom: 4 },
    itemSubDetail: { fontSize: 12, color: '#3b82f6', fontWeight: 'bold' },
    redText: { fontSize: 12, color: '#ef4444', fontWeight: 'bold' },
    orangeText: { fontSize: 12, color: '#f97316', fontWeight: 'bold' },
    itemActions: { gap: 8, justifyContent: 'center' },
    actionBtnBlue: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#dbeafe', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 }, actionBtnTextBlue: { color: '#1d4ed8', fontSize: 12, fontWeight: 'bold' },
    actionBtnGreen: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#dcfce7', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 }, actionBtnTextGreen: { color: '#15803d', fontSize: 12, fontWeight: 'bold' },
});

export default NotificationModal;