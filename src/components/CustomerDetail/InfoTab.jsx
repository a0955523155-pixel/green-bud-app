import React from 'react';
import { StyleSheet, Text, View, Linking, TouchableOpacity, Platform } from 'react-native';
import { Phone, MapPin, Briefcase, StickyNote, Image as ImageIcon, Map, Navigation, Layout, Wrench } from 'lucide-react-native';

const InfoTab = ({ customer, isSeller, canEdit, formatAddress, renderDocument, darkMode }) => {
    const isRental = customer.category && customer.category.includes('出租');
    
    const theme = {
        cardBg: darkMode ? '#0f172a' : '#ffffff',
        border: darkMode ? '#1e293b' : '#f1f5f9',
        textMain: darkMode ? '#f8fafc' : '#0f172a',
        textSub: darkMode ? '#94a3b8' : '#64748b',
        boxBg: darkMode ? '#1e293b' : '#f8fafc',
    };

    const handleCall = () => {
        if (customer.phone) Linking.openURL(`tel:${customer.phone}`);
    };

    return (
        <View style={styles.container}>
            <View style={[styles.card, { backgroundColor: theme.cardBg, borderColor: theme.border }]}>
                
                <View style={styles.row}>
                    <View style={styles.halfCol}>
                        <Text style={[styles.label, { color: theme.textSub }]}>承辦專員</Text>
                        <View style={styles.valueRow}>
                            <Briefcase color="#2563eb" size={16} />
                            <Text style={styles.valueTextBlue}>{customer.assignedAgent || customer.ownerName || '未指定'}</Text>
                        </View>
                    </View>
                    <View style={styles.halfCol}>
                        <Text style={[styles.label, { color: theme.textSub }]}>聯絡電話</Text>
                        <View style={styles.valueRow}>
                            <Phone color="#2563eb" size={16} />
                            <Text style={styles.valueTextPhone}>{customer.phone || '未填寫'}</Text>
                            {customer.phone && (
                                <TouchableOpacity onPress={handleCall} style={styles.callBtn}>
                                    <Text style={styles.callBtnText}>撥打</Text>
                                </TouchableOpacity>
                            )}
                        </View>
                    </View>
                </View>

                <View style={styles.divider} />

                <View style={styles.row}>
                    <View style={styles.fullCol}>
                        <Text style={[styles.label, { color: theme.textSub }]}>{isSeller ? (isRental ? '租金' : '開價') : '需求預算'}</Text>
                        <Text style={styles.priceValue}>
                            {isSeller ? customer.totalPrice : customer.value || 0} 
                            <Text style={styles.priceUnit}>{isRental ? ' 元' : ' 萬'}</Text>
                        </Text>
                    </View>
                </View>

                <View style={styles.divider} />

                {isSeller ? (
                    <>
                        <View style={styles.row}>
                            <View style={styles.halfCol}>
                                <Text style={[styles.label, { color: theme.textSub }]}>物件類型</Text>
                                <Text style={[styles.valueText, { color: theme.textMain }]}>{customer.propertyType || '未指定'}</Text>
                            </View>
                            <View style={styles.halfCol}>
                                <Text style={[styles.label, { color: theme.textSub }]}>地坪/建坪</Text>
                                <Text style={[styles.valueText, { color: theme.textMain }]}>{customer.landPing || 0} / {customer.buildPing || 0} 坪</Text>
                            </View>
                        </View>
                        <View style={styles.fullColSpace}>
                            <Text style={[styles.label, { color: theme.textSub }]}>地址資訊</Text>
                            <View style={styles.valueRow}>
                                <MapPin color="#64748b" size={16} />
                                <Text style={[styles.valueText, { color: theme.textMain }]}>{customer.city} {customer.reqRegion} {formatAddress ? formatAddress() : ''}</Text>
                            </View>
                            {(customer.landSection || customer.landNumber) && canEdit && (
                                <Text style={styles.subAddress}>段號：{customer.landSection} {customer.landNumber}</Text>
                            )}
                        </View>
                    </>
                ) : (
                    <View style={styles.row}>
                        <View style={styles.halfCol}>
                            <Text style={[styles.label, { color: theme.textSub }]}>需求區域</Text>
                            <Text style={[styles.valueText, { color: theme.textMain }]}>{customer.reqRegion || '不限'}</Text>
                        </View>
                        <View style={styles.halfCol}>
                            <Text style={[styles.label, { color: theme.textSub }]}>需求坪數</Text>
                            <Text style={[styles.valueText, { color: theme.textMain }]}>{customer.minPing || 0} ~ {customer.maxPing || '不限'} 坪</Text>
                        </View>
                    </View>
                )}

                {customer.industry && (
                    <View style={styles.fullColSpaceTopBorder}>
                        <Text style={[styles.label, { color: theme.textSub }]}>行業別</Text>
                        <View style={styles.valueRow}>
                            <Briefcase color="#2563eb" size={16} />
                            <Text style={styles.valueTextBlue}>{customer.industry}</Text>
                        </View>
                    </View>
                )}

                {customer.vendorInfo && (
                    <View style={styles.fullColSpaceTopBorder}>
                        {/* 修正：把 label 換成 Text */}
                        <Text style={[styles.label, { color: theme.textSub }]}>配合廠商資訊</Text>
                        <View style={styles.valueRow}>
                            <Wrench color="#9333ea" size={16} />
                            <Text style={styles.valueTextPurple}>{customer.vendorInfo}</Text>
                        </View>
                    </View>
                )}

                <View style={styles.remarksBox}>
                    <View style={styles.valueRow}>
                        <StickyNote color="#64748b" size={14} />
                        <Text style={[styles.label, { color: theme.textSub }]}>備註事項</Text>
                    </View>
                    <View style={[styles.remarksContent, { backgroundColor: theme.boxBg }]}>
                        <Text style={[styles.remarksText, { color: theme.textMain }]}>{customer.remarks || "無備註內容"}</Text>
                    </View>
                </View>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { paddingBottom: 24 },
    card: { borderRadius: 16, borderWidth: 1, padding: 16, marginBottom: 16 },
    row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
    halfCol: { flex: 1, paddingRight: 8 },
    fullCol: { flex: 1 },
    fullColSpace: { flex: 1, marginTop: 12 },
    fullColSpaceTopBorder: { flex: 1, marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: '#e2e8f0' },
    label: { fontSize: 12, fontWeight: 'bold', marginBottom: 4 },
    valueRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    valueText: { fontSize: 15, fontWeight: 'bold' },
    valueTextBlue: { fontSize: 15, fontWeight: 'bold', color: '#2563eb' },
    valueTextPurple: { fontSize: 15, fontWeight: 'bold', color: '#9333ea' },
    valueTextPhone: { fontSize: 16, fontWeight: 'bold', fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace' },
    callBtn: { backgroundColor: '#dcfce7', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, marginLeft: 4 },
    callBtnText: { color: '#166534', fontSize: 10, fontWeight: 'bold' },
    priceValue: { fontSize: 24, fontWeight: '900', color: '#22c55e' },
    priceUnit: { fontSize: 14, color: '#64748b', fontWeight: 'normal' },
    divider: { height: 1, backgroundColor: '#f1f5f9', marginVertical: 8 },
    subAddress: { fontSize: 12, color: '#64748b', marginTop: 4, marginLeft: 22 },
    remarksBox: { marginTop: 16, paddingTop: 16, borderTopWidth: 1, borderTopColor: '#e2e8f0' },
    remarksContent: { padding: 12, borderRadius: 12, marginTop: 8 },
    remarksText: { fontSize: 14, lineHeight: 22 }
});

export default InfoTab;