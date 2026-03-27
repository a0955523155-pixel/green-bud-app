import React, { useState, useMemo, useEffect } from 'react';
import { 
    StyleSheet, Text, View, TouchableOpacity, ScrollView, 
    Image, Modal, Alert, Dimensions, Platform 
} from 'react-native';
import { 
    X, Printer, Edit, Trash2, Megaphone // ★ 補齊廣播圖示
} from 'lucide-react-native';
import { STATUS_CONFIG } from '../config/constants';

import InfoTab from './CustomerDetail/InfoTab';
import NotesTab from './CustomerDetail/NotesTab';
import MatchTab from './CustomerDetail/MatchTab';

const StatusBadge = ({ status }) => {
    const labelMap = { 'new': '新案件', 'contacting': '洽談中', 'viewed': '已帶看', 'commissioned': '已委託', 'offer': '已收斡', 'closed': '已成交', 'lost': '已無效' };
    const label = labelMap[status] || (STATUS_CONFIG[status] || STATUS_CONFIG['new']).label;
    
    let bgColor = '#ccfbf1'; let textColor = '#115e59'; 
    if (status === 'new') { bgColor = '#dbeafe'; textColor = '#1e40af'; }
    if (status === 'contacting') { bgColor = '#fef08a'; textColor = '#854d0e'; }
    if (status === 'closed') { bgColor = '#dcfce7'; textColor = '#166534'; }
    if (status === 'lost') { bgColor = '#f3f4f6'; textColor = '#374151'; }

    return (
        <View style={[styles.badgeContainer, { backgroundColor: bgColor }]}>
            <Text style={[styles.badgeText, { color: textColor }]}>{label}</Text>
        </View>
    );
};

const ImageLightbox = ({ src, onClose }) => {
    if (!src) return null;
    const isPdf = src.startsWith('data:application/pdf');
    return (
        <Modal visible={!!src} transparent={true} animationType="fade" onRequestClose={onClose}>
            <View style={styles.lightboxContainer}>
                <TouchableOpacity style={styles.lightboxCloseBtn} onPress={onClose}>
                    <X color="white" size={32} />
                </TouchableOpacity>
                {isPdf ? (
                    <Text style={{color: 'white', fontSize: 18}}>手機版暫不支援直接預覽 PDF</Text>
                ) : (
                    <Image source={{ uri: src }} style={styles.lightboxImage} resizeMode="contain" />
                )}
            </View>
        </Modal>
    );
};

const CustomerDetail = ({ 
    customer, allCustomers = [], currentUser, 
    onEdit, onDelete, onAddNote, onDeleteNote, onEditNote, onBack, 
    darkMode, allUsers = [], onUpdateCustomer, noteType, onBroadcast // ★ 補齊 onBroadcast Props
}) => {
    const [activeTab, setActiveTab] = useState('info'); 
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [previewImage, setPreviewImage] = useState(null);
    const [activeNoteTab, setActiveNoteTab] = useState(noteType || 'client');

    const theme = {
        bg: darkMode ? '#020617' : '#f8fafc',
        cardBg: darkMode ? '#0f172a' : '#ffffff',
        textMain: darkMode ? '#f8fafc' : '#0f172a',
        textSub: darkMode ? '#94a3b8' : '#64748b',
        border: darkMode ? '#1e293b' : '#e2e8f0',
    };

    const isSeller = ['賣方', '出租', '出租方'].includes(customer.category);
    const isAdmin = currentUser?.role === 'admin' || currentUser?.role === 'super_admin';
    const isSuperAdmin = currentUser?.role === 'super_admin';
    const isOwner = currentUser?.username === customer.owner;
    const hasFullAccess = isSuperAdmin || isOwner; 

    const isVendorIdentity = useMemo(() => {
        const hasIndustry = customer.industry && customer.industry.trim().length > 0;
        const hasVendorInfo = customer.vendorInfo && customer.vendorInfo.trim().length > 0;
        const isCategoryVendor = customer.category === '廠商';
        return hasIndustry || hasVendorInfo || isCategoryVendor;
    }, [customer]);

    const matchedObjects = useMemo(() => {
        const safeFloat = (v) => { if (!v) return 0; const num = parseFloat(String(v).replace(/,/g, '').replace(/[^0-9.]/g, '')); return isNaN(num) ? 0 : num; };
        const isAdminAccess = currentUser?.role === 'admin' || currentUser?.role === 'super_admin';

        return allCustomers.filter(target => {
            if (target.id === customer.id) return false;
            if (!isAdminAccess) {
                const targetIsCase = ['賣方', '出租', '出租方'].includes(target.category);
                const targetIsMine = target.owner === currentUser?.username;
                if (!targetIsCase && !targetIsMine) return false;
            }
            const targetIsSeller = ['賣方', '出租', '出租方'].includes(target.category);
            
            if (!isSeller) {
                if (!targetIsSeller) return false;
                const buyerReqs = (customer.reqRegion || '').split(',').map(s=>s.trim()).filter(Boolean);
                const targetAddr = [target.city, target.reqRegion, target.assignedRegion, target.road, target.landSection, target.address, target.landNo].join('');
                if (buyerReqs.length > 0 && !buyerReqs.some(req => targetAddr.includes(req))) return false;
                const buyerBudget = safeFloat(customer.value);
                const targetPrice = safeFloat(target.totalPrice);
                if (buyerBudget > 0 && targetPrice > 0) { if (targetPrice > buyerBudget * 1.15) return false; }
                return true;
            } else {
                if (targetIsSeller) return false;
                const myAddr = [customer.city, customer.reqRegion, customer.assignedRegion, customer.road, customer.landSection].join('');
                const buyerReqs = (target.reqRegion || '').split(',').map(s=>s.trim()).filter(Boolean);
                if (buyerReqs.length > 0 && !buyerReqs.some(req => myAddr.includes(req))) return false;
                const myPrice = safeFloat(customer.totalPrice);
                const buyerBudget = safeFloat(target.value);
                if (myPrice > 0 && buyerBudget > 0) { if (myPrice > buyerBudget * 1.15) return false; }
                return true;
            }
        });
    }, [customer, allCustomers, isSeller, currentUser]);

    const handlePrintClick = () => { 
        Alert.alert("功能建置中", "手機端產生 PDF 報表功能將於後續整合 Expo Print 套件後開放。");
    };

    return (
        <View style={[styles.container, { backgroundColor: theme.bg }]}>
            {previewImage && <ImageLightbox src={previewImage} onClose={() => setPreviewImage(null)} />}

            <View style={[styles.header, { backgroundColor: theme.cardBg, borderBottomColor: theme.border }]}>
                <View style={styles.headerLeft}>
                    <TouchableOpacity onPress={onBack} style={styles.iconBtn}>
                        <X color={theme.textMain} size={28} />
                    </TouchableOpacity>
                    <View>
                        <Text style={[styles.headerTitle, { color: theme.textMain }]} numberOfLines={1}>
                            {customer.name}
                        </Text>
                        <StatusBadge status={customer.status} />
                    </View>
                </View>
                
                <View style={styles.headerRight}>
                    {/* ★ 新增：廣播按鈕 */}
                    {isSeller && (
                        <TouchableOpacity onPress={() => onBroadcast(customer)} style={[styles.actionBtn, { backgroundColor: '#f3e8ff' }]}>
                            <Megaphone color="#9333ea" size={20} />
                        </TouchableOpacity>
                    )}
                    {isSeller && (
                        <TouchableOpacity onPress={handlePrintClick} style={[styles.actionBtn, { backgroundColor: '#f1f5f9' }]}>
                            <Printer color="#475569" size={20} />
                        </TouchableOpacity>
                    )}
                    {hasFullAccess && (
                        <>
                            <TouchableOpacity onPress={onEdit} style={[styles.actionBtn, { backgroundColor: '#eff6ff' }]}>
                                <Edit color="#2563eb" size={20} />
                            </TouchableOpacity>
                            <TouchableOpacity onPress={() => setShowDeleteModal(true)} style={[styles.actionBtn, { backgroundColor: '#fef2f2' }]}>
                                <Trash2 color="#dc2626" size={20} />
                            </TouchableOpacity>
                        </>
                    )}
                </View>
            </View>

            <ScrollView style={styles.content}>
                <View style={[styles.tabContainer, { backgroundColor: darkMode ? '#1e293b' : '#e2e8f0' }]}>
                    <TouchableOpacity onPress={() => setActiveTab('info')} style={[styles.tabBtn, activeTab === 'info' && styles.tabActive]}>
                        <Text style={[styles.tabText, activeTab === 'info' && styles.tabTextActive]}>基本資料</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => setActiveTab('notes')} style={[styles.tabBtn, activeTab === 'notes' && styles.tabActive]}>
                        <Text style={[styles.tabText, activeTab === 'notes' && styles.tabTextActive]}>
                            回報紀錄 ({(customer.notes || []).length})
                        </Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => setActiveTab('match')} style={[styles.tabBtn, activeTab === 'match' && styles.tabActive]}>
                        <Text style={[styles.tabText, activeTab === 'match' && { color: '#9333ea' }]}>
                            智慧配對 ({matchedObjects.length})
                        </Text>
                    </TouchableOpacity>
                </View>

                {activeTab === 'info' && (
                    <InfoTab 
                        customer={customer} 
                        isSeller={isSeller} 
                        canEdit={hasFullAccess} 
                        darkMode={darkMode} 
                    />
                )}
                {activeTab === 'notes' && (
                    <NotesTab 
                        customer={customer}
                        currentUser={currentUser}
                        isAdmin={isAdmin}
                        onAddNote={onAddNote}
                        onDeleteNote={onDeleteNote}
                        onEditNote={onEditNote}
                        darkMode={darkMode}
                        activeNoteTab={activeNoteTab}
                        setActiveNoteTab={setActiveNoteTab}
                        isVendorIdentity={isVendorIdentity}
                        viewMode={noteType || 'client'}
                    />
                )}
                {activeTab === 'match' && (
                    <MatchTab 
                        matchedObjects={matchedObjects}
                        isSeller={isSeller}
                        customer={customer}
                        darkMode={darkMode}
                    />
                )}
            </ScrollView>

            <Modal visible={showDeleteModal} transparent={true} animationType="fade">
                <View style={styles.modalOverlay}>
                    <View style={[styles.modalCard, { backgroundColor: theme.cardBg, borderColor: '#ef4444', borderWidth: 2 }]}>
                        <View style={styles.modalIconBox}><Trash2 color="#dc2626" size={32} /></View>
                        <Text style={[styles.modalTitle, { color: theme.textMain }]}>確認刪除資料？</Text>
                        <Text style={styles.modalSubtitle}>此操作無法復原，您確定要永久刪除此筆資料嗎？</Text>
                        <View style={styles.modalBtnRow}>
                            <TouchableOpacity onPress={() => setShowDeleteModal(false)} style={styles.modalBtnCancel}>
                                <Text style={styles.modalBtnCancelText}>取消</Text>
                            </TouchableOpacity>
                            <TouchableOpacity onPress={onDelete} style={styles.modalBtnDelete}>
                                <Text style={styles.modalBtnDeleteText}>確認刪除</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        </View>
    );
};

const { width, height } = Dimensions.get('window');

const styles = StyleSheet.create({
    container: { flex: 1 },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingTop: Platform.OS === 'ios' ? 50 : 20, paddingBottom: 16, borderBottomWidth: 1 },
    headerLeft: { flexDirection: 'row', alignItems: 'center', flex: 1 },
    iconBtn: { padding: 8, marginRight: 8 },
    headerTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 4 },
    badgeContainer: { alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 12, borderWidth: 1, borderColor: 'transparent' },
    badgeText: { fontSize: 12, fontWeight: 'bold' },
    headerRight: { flexDirection: 'row', gap: 8 },
    actionBtn: { width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center' },
    content: { flex: 1, padding: 16 },
    tabContainer: { flexDirection: 'row', padding: 4, borderRadius: 12, marginBottom: 16 },
    tabBtn: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 8 },
    tabActive: { backgroundColor: '#ffffff', shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 2, elevation: 2 },
    tabText: { fontSize: 14, fontWeight: 'bold', color: '#64748b' },
    tabTextActive: { color: '#2563eb' },
    lightboxContainer: { flex: 1, backgroundColor: 'rgba(0,0,0,0.95)', justifyContent: 'center', alignItems: 'center' },
    lightboxCloseBtn: { position: 'absolute', top: 50, right: 20, zIndex: 100, padding: 8, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 20 },
    lightboxImage: { width: width, height: height * 0.8 },
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', alignItems: 'center', padding: 16 },
    modalCard: { width: '100%', maxWidth: 320, borderRadius: 24, padding: 24, alignItems: 'center' },
    modalIconBox: { backgroundColor: '#fee2e2', padding: 16, borderRadius: 50, marginBottom: 16 },
    modalTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 8 },
    modalSubtitle: { fontSize: 14, color: '#64748b', textAlign: 'center', marginBottom: 24 },
    modalBtnRow: { flexDirection: 'row', gap: 12, width: '100%' },
    modalBtnCancel: { flex: 1, paddingVertical: 14, backgroundColor: '#f1f5f9', borderRadius: 12, alignItems: 'center' },
    modalBtnCancelText: { color: '#475569', fontWeight: 'bold', fontSize: 16 },
    modalBtnDelete: { flex: 1, paddingVertical: 14, backgroundColor: '#dc2626', borderRadius: 12, alignItems: 'center' },
    modalBtnDeleteText: { color: 'white', fontWeight: 'bold', fontSize: 16 }
});

export default CustomerDetail;