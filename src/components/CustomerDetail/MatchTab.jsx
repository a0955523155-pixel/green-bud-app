import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Target, MapPin, User, Briefcase } from 'lucide-react-native';

const MatchTab = ({ matchedObjects, isSeller, customer, darkMode }) => {
    
    const theme = {
        cardBg: darkMode ? '#0f172a' : '#ffffff',
        border: darkMode ? '#1e293b' : '#e2e8f0',
        textMain: darkMode ? '#f8fafc' : '#0f172a',
        textSub: darkMode ? '#94a3b8' : '#64748b',
    };

    return (
        <View style={styles.container}>
            {/* 條件面板 */}
            <View style={styles.conditionBox}>
                <View style={styles.conditionHeader}>
                    <Target color="#9333ea" size={18} />
                    <Text style={styles.conditionTitle}>配對條件 ({isSeller ? '本案條件' : '需求條件'})</Text>
                </View>
                <View style={styles.conditionList}>
                    {isSeller ? (
                        <>
                            <Text style={styles.conditionItem}>• 本案區域：{customer.reqRegion || customer.assignedRegion}</Text>
                            <Text style={styles.conditionItem}>• 本案類型：{customer.propertyType || '未指定'}</Text>
                            <Text style={styles.conditionItem}>• 本案坪數：地 {customer.landPing || 0} / 建 {customer.buildPing || 0}</Text>
                        </>
                    ) : (
                        <>
                            <Text style={styles.conditionItem}>• 需求區域：{customer.reqRegion || '不限'}</Text>
                            <Text style={styles.conditionItem}>• 需求類型：{customer.targetPropertyType || '不限'}</Text>
                            <Text style={styles.conditionItem}>• 需求坪數：{customer.minPing || 0} ~ {customer.maxPing || '不限'} 坪</Text>
                        </>
                    )}
                </View>
            </View>

            {/* 配對結果 */}
            {matchedObjects.length === 0 ? (
                <View style={styles.emptyBox}>
                    <Text style={styles.emptyText}>{isSeller ? '目前沒有符合需求的買方' : '目前沒有符合條件的物件'}</Text>
                </View>
            ) : (
                <View style={styles.resultList}>
                    {matchedObjects.map(obj => {
                        const isObjSeller = ['賣方', '出租', '出租方'].includes(obj.category);
                        return (
                            <View key={obj.id} style={[styles.matchCard, { backgroundColor: theme.cardBg, borderColor: theme.border }]}>
                                <Text style={[styles.objName, { color: theme.textMain }]}>
                                    {isObjSeller ? (obj.caseName || obj.name) : obj.name}
                                </Text>
                                
                                <View style={styles.tagsRow}>
                                    <View style={[styles.tag, { backgroundColor: darkMode ? '#1e293b' : '#f1f5f9' }]}>
                                        <MapPin color="#64748b" size={12} />
                                        <Text style={styles.tagText}>{isObjSeller ? `${obj.city||''}${obj.reqRegion || obj.assignedRegion||''}` : (obj.reqRegion || '不限')}</Text>
                                    </View>
                                    
                                    {isObjSeller && (
                                        <View style={[styles.tag, { backgroundColor: darkMode ? '#1e293b' : '#f1f5f9' }]}>
                                            <User color="#64748b" size={12} />
                                            <Text style={styles.tagText}>屋主: {obj.name}</Text>
                                        </View>
                                    )}
                                    
                                    <View style={[styles.tag, { backgroundColor: darkMode ? '#1e293b' : '#f1f5f9' }]}>
                                        <Briefcase color="#64748b" size={12} />
                                        <Text style={styles.tagText}>承辦: {obj.assignedAgent || obj.ownerName}</Text>
                                    </View>
                                </View>
                            </View>
                        );
                    })}
                </View>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: { paddingBottom: 24 },
    conditionBox: { backgroundColor: '#faf5ff', padding: 16, borderRadius: 16, marginBottom: 16, borderWidth: 1, borderColor: '#f3e8ff' },
    conditionHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
    conditionTitle: { fontSize: 15, fontWeight: 'bold', color: '#7e22ce' },
    conditionList: { gap: 4, paddingLeft: 8 },
    conditionItem: { fontSize: 13, color: '#6b21a8', opacity: 0.8 },
    emptyBox: { padding: 40, alignItems: 'center' },
    emptyText: { color: '#94a3b8', fontSize: 14 },
    resultList: { gap: 12 },
    matchCard: { padding: 16, borderRadius: 16, borderWidth: 1 },
    objName: { fontSize: 16, fontWeight: 'bold', marginBottom: 12 },
    tagsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    tag: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
    tagText: { fontSize: 11, color: '#64748b', fontWeight: 'bold' }
});

export default MatchTab;