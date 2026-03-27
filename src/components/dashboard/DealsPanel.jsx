import React, { useState } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, ScrollView } from 'react-native';
import { Plus } from 'lucide-react-native';
import DealForm from '../DealForm'; 

const DealsPanel = ({ deals = [], allUsers, scrivenerOptions, onSave, onDelete, darkMode }) => {
    const [editingDeal, setEditingDeal] = useState(null);
    const [showDealForm, setShowDealForm] = useState(false);

    const theme = { bg: darkMode ? '#0f172a' : '#ffffff', textMain: darkMode ? '#ffffff' : '#1f2937', border: darkMode ? '#1e293b' : '#f3f4f6', cardBg: darkMode ? '#1e293b' : '#f8fafc' };

    return (
        <View style={styles.container}>
            {(showDealForm || editingDeal) && (
                <DealForm 
                    deal={editingDeal} allUsers={allUsers} scrivenerOptions={scrivenerOptions} darkMode={darkMode}
                    onSave={(data) => { onSave(data); setShowDealForm(false); setEditingDeal(null); }} 
                    onCancel={() => { setShowDealForm(false); setEditingDeal(null); }} 
                    onDelete={(id) => { onDelete(id); setShowDealForm(false); setEditingDeal(null); }} 
                />
            )}

            <View style={styles.header}>
                <TouchableOpacity onPress={() => setShowDealForm(true)} style={styles.addBtn}>
                    <Plus color="white" size={16}/><Text style={styles.addBtnText}>新增成交報告</Text>
                </TouchableOpacity>
            </View>

            <ScrollView style={styles.list}>
                <View style={styles.grid}>
                    {deals.length === 0 ? <Text style={styles.emptyText}>尚無成交報告</Text> : deals.map(deal => (
                        <TouchableOpacity key={deal.id} style={[styles.card, { backgroundColor: theme.cardBg, borderColor: theme.border }]} onPress={() => setEditingDeal(deal)}>
                            <View style={styles.cardHeader}>
                                <Text style={[styles.caseName, { color: theme.textMain }]} numberOfLines={1}>{deal.caseName || '未命名案件'}</Text>
                                <View style={styles.dateBadge}><Text style={styles.dateText}>{deal.dealDate}</Text></View>
                            </View>
                            <Text style={styles.priceText}>成交總價: <Text style={styles.priceNum}>{deal.totalPrice}</Text></Text>
                            <View style={styles.partiesRow}>
                                <Text style={styles.partyText}>賣: {deal.sellerName}</Text>
                                <Text style={styles.partyText}>買: {deal.buyerName}</Text>
                            </View>
                        </TouchableOpacity>
                    ))}
                </View>
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1 },
    header: { flexDirection: 'row', justifyContent: 'flex-end', marginBottom: 16 },
    addBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#2563eb', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 12 },
    addBtnText: { color: 'white', fontWeight: 'bold', fontSize: 14 },
    list: { flex: 1 },
    grid: { gap: 12 },
    emptyText: { textAlign: 'center', color: '#9ca3af', marginTop: 40 },
    card: { padding: 16, borderRadius: 16, borderWidth: 1 },
    cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
    caseName: { fontSize: 16, fontWeight: 'bold', flex: 1, paddingRight: 8 },
    dateBadge: { backgroundColor: '#dcfce7', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
    dateText: { color: '#15803d', fontSize: 10, fontWeight: 'bold' },
    priceText: { fontSize: 14, color: '#6b7280', marginBottom: 8 },
    priceNum: { fontWeight: 'bold', color: '#3b82f6', fontSize: 16 },
    partiesRow: { flexDirection: 'row', justifyContent: 'space-between', paddingTop: 8, borderTopWidth: 1, borderTopColor: '#e5e7eb', borderStyle: 'dashed' },
    partyText: { fontSize: 12, color: '#9ca3af' }
});

export default DealsPanel;