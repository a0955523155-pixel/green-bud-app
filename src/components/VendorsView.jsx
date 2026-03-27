import React, { useState, useMemo } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, ScrollView, Platform } from 'react-native';
import { Search, Phone, MessageSquare, Wrench, ChevronRight } from 'lucide-react-native';

const VendorsView = ({ customers, onVendorClick, darkMode }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [filterType, setFilterType] = useState('all');

    const theme = {
        bg: darkMode ? '#020617' : '#f8fafc',
        cardBg: darkMode ? '#0f172a' : '#ffffff',
        textMain: darkMode ? '#f8fafc' : '#0f172a',
        textSub: darkMode ? '#94a3b8' : '#64748b',
        border: darkMode ? '#1e293b' : '#e2e8f0',
        inputBg: darkMode ? '#1e293b' : '#f8fafc',
    };

    const allVendors = useMemo(() => {
        return customers.filter(c => {
            const hasIndustry = c.industry && c.industry.trim().length > 0;
            const hasVendorInfo = c.vendorInfo && c.vendorInfo.trim().length > 0;
            const isCategoryVendor = c.category === '廠商';
            return isCategoryVendor || hasIndustry || hasVendorInfo;
        });
    }, [customers]);

    const filteredVendors = useMemo(() => {
        let data = allVendors;
        if (searchTerm) {
            const lower = searchTerm.toLowerCase();
            data = data.filter(v => 
                (v.name && v.name.toLowerCase().includes(lower)) ||
                (v.phone && v.phone.includes(searchTerm)) ||
                (v.industry && v.industry.includes(searchTerm)) ||
                (v.vendorInfo && v.vendorInfo.includes(searchTerm))
            );
        }
        if (filterType !== 'all') {
            data = data.filter(v => v.industry === filterType);
        }
        return data;
    }, [allVendors, searchTerm, filterType]);

    const industries = useMemo(() => {
        const list = allVendors.map(v => v.industry).filter(Boolean);
        return [...new Set(list)];
    }, [allVendors]);

    return (
        <View style={[styles.container, { backgroundColor: theme.bg }]}>
            {/* Header */}
            <View style={[styles.header, { backgroundColor: theme.cardBg, borderBottomColor: theme.border }]}>
                <View style={styles.headerTitleRow}>
                    <Wrench color="#9333ea" size={24} />
                    <Text style={[styles.headerTitle, { color: theme.textMain }]}>我的廠商名冊</Text>
                </View>
                
                <View style={styles.searchRow}>
                    <View style={[styles.searchBox, { backgroundColor: theme.inputBg, borderColor: theme.border }]}>
                        <Search color={theme.textSub} size={20} style={styles.searchIcon} />
                        <TextInput 
                            style={[styles.searchInput, { color: theme.textMain }]}
                            placeholder="搜尋廠商..."
                            placeholderTextColor={theme.textSub}
                            value={searchTerm}
                            onChangeText={setSearchTerm}
                        />
                    </View>
                </View>

                {/* 分類過濾列 (橫向滑動) */}
                <View style={styles.filterContainer}>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterScroll}>
                        <TouchableOpacity onPress={() => setFilterType('all')} style={[styles.filterBtn, filterType === 'all' ? styles.filterBtnActive : { backgroundColor: theme.inputBg, borderColor: theme.border }]}>
                            <Text style={[styles.filterText, filterType === 'all' ? styles.filterTextActive : { color: theme.textSub }]}>全部</Text>
                        </TouchableOpacity>
                        {industries.map(ind => (
                            <TouchableOpacity key={ind} onPress={() => setFilterType(ind)} style={[styles.filterBtn, filterType === ind ? styles.filterBtnActive : { backgroundColor: theme.inputBg, borderColor: theme.border }]}>
                                <Text style={[styles.filterText, filterType === ind ? styles.filterTextActive : { color: theme.textSub }]}>{ind}</Text>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>
                </View>
            </View>

            {/* 廠商列表 */}
            <ScrollView style={styles.listContent} contentContainerStyle={{ padding: 16, paddingBottom: 100 }}>
                {filteredVendors.length === 0 ? (
                    <View style={styles.emptyContainer}>
                        <Wrench color={theme.textSub} size={48} style={{ opacity: 0.3, marginBottom: 16 }} />
                        <Text style={[styles.emptyText, { color: theme.textSub }]}>找不到符合的廠商資料</Text>
                    </View>
                ) : (
                    filteredVendors.map(vendor => {
                        const vendorNotes = (vendor.notes || []).filter(n => n.type === 'vendor');
                        const regionShort = vendor.reqRegion ? vendor.reqRegion.split(',')[0] : '';
                        
                        return (
                            <TouchableOpacity 
                                key={vendor.id} 
                                onPress={() => onVendorClick(vendor)}
                                style={[styles.card, { backgroundColor: theme.cardBg, borderColor: theme.border }]}
                                activeOpacity={0.7}
                            >
                                <View style={styles.cardHeader}>
                                    <View style={styles.cardHeaderLeft}>
                                        <Text style={[styles.vendorName, { color: theme.textMain }]} numberOfLines={1}>{vendor.name}</Text>
                                        {vendor.industry && (
                                            <View style={styles.industryBadge}>
                                                <Text style={styles.industryText}>{vendor.industry}</Text>
                                            </View>
                                        )}
                                    </View>
                                    {regionShort ? (
                                        <View style={[styles.regionBadge, { backgroundColor: theme.inputBg }]}>
                                            <Text style={[styles.regionText, { color: theme.textSub }]}>{regionShort}</Text>
                                        </View>
                                    ) : null}
                                </View>

                                <View style={styles.cardBody}>
                                    <View style={styles.phoneRow}>
                                        <Phone color="#3b82f6" size={16} />
                                        <Text style={styles.phoneText}>{vendor.phone || '無電話'}</Text>
                                    </View>
                                    {vendor.vendorInfo && (
                                        <View style={[styles.infoBox, { backgroundColor: theme.inputBg }]}>
                                            <Text style={[styles.infoLabel, { color: theme.textSub }]}>服務項目</Text>
                                            <Text style={[styles.infoText, { color: theme.textSub }]} numberOfLines={2}>{vendor.vendorInfo}</Text>
                                        </View>
                                    )}
                                </View>

                                <View style={[styles.cardFooter, { borderTopColor: theme.border }]}>
                                    <View style={styles.notesRow}>
                                        <MessageSquare color={theme.textSub} size={16} />
                                        <Text style={[styles.notesText, { color: theme.textSub }]}>記事本 ({vendorNotes.length})</Text>
                                    </View>
                                    <ChevronRight color={theme.textSub} size={20} />
                                </View>
                            </TouchableOpacity>
                        );
                    })
                )}
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1 },
    header: { paddingTop: Platform.OS === 'ios' ? 55 : 20, paddingBottom: 12, borderBottomWidth: 1 },
    headerTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 16, marginBottom: 12 },
    headerTitle: { fontSize: 24, fontWeight: '900' },
    searchRow: { paddingHorizontal: 16, marginBottom: 12 },
    searchBox: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, borderRadius: 12, borderWidth: 1, height: 48 },
    searchIcon: { marginRight: 8 },
    searchInput: { flex: 1, fontSize: 16 },
    filterContainer: { paddingLeft: 16 },
    filterScroll: { paddingRight: 16, gap: 8, paddingBottom: 4 },
    filterBtn: { paddingHorizontal: 16, paddingVertical: 6, borderRadius: 20, borderWidth: 1 },
    filterBtnActive: { backgroundColor: '#9333ea', borderColor: '#9333ea' },
    filterText: { fontSize: 14, fontWeight: 'bold' },
    filterTextActive: { color: 'white' },
    listContent: { flex: 1 },
    card: { borderRadius: 16, borderWidth: 1, padding: 16, marginBottom: 12, shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 3, elevation: 2 },
    cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 },
    cardHeaderLeft: { flexDirection: 'row', alignItems: 'center', flex: 1, flexWrap: 'wrap', gap: 8 },
    vendorName: { fontSize: 18, fontWeight: 'bold', flexShrink: 1 },
    industryBadge: { backgroundColor: '#f3e8ff', borderColor: '#e9d5ff', borderWidth: 1, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
    industryText: { color: '#9333ea', fontSize: 12, fontWeight: 'bold' },
    regionBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, marginLeft: 8 },
    regionText: { fontSize: 12 },
    cardBody: { marginBottom: 12 },
    phoneRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
    phoneText: { fontSize: 15, fontWeight: 'bold', fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace', color: '#3b82f6' },
    infoBox: { padding: 10, borderRadius: 8 },
    infoLabel: { fontSize: 10, marginBottom: 4 },
    infoText: { fontSize: 13, lineHeight: 18 },
    cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 12, borderTopWidth: 1, borderStyle: 'dashed' },
    notesRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    notesText: { fontSize: 14, fontWeight: 'bold' },
    emptyContainer: { alignItems: 'center', marginTop: 60 },
    emptyText: { fontSize: 16 }
});

export default VendorsView;