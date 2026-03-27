import React, { useState } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { LayoutGrid, Plus, Trash2, MapPin, Megaphone, ChevronDown, ChevronUp, Calendar, DollarSign, Edit2 } from 'lucide-react-native';

const ProjectsPanel = ({ 
    companyProjects = {}, projectAds = {}, newRegionName, setNewRegionName, newProjectNames, setNewProjectNames,
    onAddRegion, onDeleteRegion, onAddProject, onDeleteProject, onManageAd, triggerDeleteAd, darkMode 
}) => {
    const [expandedProjects, setExpandedProjects] = useState({});
    const theme = { bg: darkMode ? '#0f172a' : '#ffffff', textMain: darkMode ? '#ffffff' : '#1f2937', textSub: darkMode ? '#94a3b8' : '#6b7280', border: darkMode ? '#1e293b' : '#e5e7eb', cardBg: darkMode ? '#1e293b' : '#f8fafc', inputBg: darkMode ? '#1e293b' : '#f9fafb' };

    const toggleExpand = (pName) => setExpandedProjects(prev => ({ ...prev, [pName]: !prev[pName] }));
    const getAdStatus = (end) => {
        if (!end) return { text: '進行中', bg: '#dbeafe', color: '#2563eb' };
        const diff = Math.ceil((new Date(end) - new Date()) / 86400000);
        if (diff < 0) return { text: '已結束', bg: '#f3f4f6', color: '#6b7280' };
        if (diff <= 3) return { text: `剩 ${diff} 天`, bg: '#fee2e2', color: '#dc2626' };
        return { text: '進行中', bg: '#dbeafe', color: '#2563eb' };
    };

    return (
        <View style={styles.container}>
            {/* 新增區域 */}
            <View style={[styles.card, { backgroundColor: theme.bg, borderColor: theme.border }]}>
                <View style={styles.cardHeader}><MapPin color="#3b82f6" size={20}/><Text style={[styles.cardTitle, { color: theme.textMain }]}>區域管理</Text></View>
                <View style={styles.inputRow}>
                    <TextInput style={[styles.input, { backgroundColor: theme.inputBg, borderColor: theme.border, color: theme.textMain }]} value={newRegionName} onChangeText={setNewRegionName} placeholder="新增區域 (如: 三民區)" placeholderTextColor={theme.textSub} />
                    <TouchableOpacity onPress={onAddRegion} style={styles.addBtn}><Plus color="white" size={20}/></TouchableOpacity>
                </View>
            </View>

            {/* 區域與案場列表 */}
            {Object.entries(companyProjects || {}).map(([region, projects]) => {
                const projList = Array.isArray(projects) ? projects : [];
                return (
                    <View key={region} style={[styles.card, { backgroundColor: theme.bg, borderColor: theme.border }]}>
                        <View style={[styles.regionHeader, { borderBottomColor: theme.border }]}>
                            <View style={styles.cardHeader}><MapPin color="#f97316" size={24}/><Text style={[styles.regionTitle, { color: theme.textMain }]}>{region}</Text></View>
                            <TouchableOpacity onPress={() => Alert.alert('確認', `刪除 ${region}？`, [{text:'取消'}, {text:'刪除', onPress:()=>onDeleteRegion(region)}])} style={styles.delIconBtn}><Trash2 color="#ef4444" size={20}/></TouchableOpacity>
                        </View>
                        
                        <View style={styles.inputRow}>
                            <TextInput style={[styles.input, { backgroundColor: theme.inputBg, borderColor: theme.border, color: theme.textMain }]} value={newProjectNames[region] || ''} onChangeText={t => setNewProjectNames({...newProjectNames, [region]: t})} placeholder={`在 ${region} 新增案場`} placeholderTextColor={theme.textSub} />
                            <TouchableOpacity onPress={() => onAddProject(region)} style={[styles.addBtn, { backgroundColor: '#64748b' }]}><Plus color="white" size={20}/></TouchableOpacity>
                        </View>

                        <View style={styles.projectsGrid}>
                            {projList.map((project, idx) => {
                                const ads = (projectAds[project] || []).map(ad => typeof ad === 'string' ? { id: Math.random(), name: ad } : ad);
                                const isExpanded = expandedProjects[project];
                                return (
                                    <View key={idx} style={[styles.projectCard, { backgroundColor: theme.cardBg, borderColor: theme.border }]}>
                                        <View style={styles.projHeader}>
                                            <View style={styles.cardHeader}><LayoutGrid color="#3b82f6" size={18}/><Text style={[styles.projTitle, { color: theme.textMain }]}>{project}</Text></View>
                                            <TouchableOpacity onPress={() => Alert.alert('確認', `刪除案場 ${project}？`, [{text:'取消'}, {text:'刪除', onPress:()=>onDeleteProject(region, project)}])}><Trash2 color="#9ca3af" size={16}/></TouchableOpacity>
                                        </View>
                                        <View style={styles.projActions}>
                                            <TouchableOpacity onPress={() => onManageAd(project, null)} style={styles.addAdBtn}><Plus color="white" size={16}/><Text style={styles.addAdText}>新增廣告</Text></TouchableOpacity>
                                            {ads.length > 0 && (
                                                <View style={[styles.adsBox, { borderColor: theme.border }]}>
                                                    <TouchableOpacity onPress={() => toggleExpand(project)} style={styles.adsToggle}>
                                                        <View style={styles.cardHeader}><Megaphone color="#f97316" size={14}/><Text style={[styles.adsCount, { color: theme.textSub }]}>廣告紀錄 ({ads.length})</Text></View>
                                                        {isExpanded ? <ChevronUp color={theme.textSub} size={16}/> : <ChevronDown color={theme.textSub} size={16}/>}
                                                    </TouchableOpacity>
                                                    {isExpanded && (
                                                        <View style={[styles.adsList, { borderTopColor: theme.border }]}>
                                                            {ads.map((ad, adIdx) => {
                                                                const status = getAdStatus(ad.endDate);
                                                                return (
                                                                    <View key={adIdx} style={[styles.adItem, { borderBottomColor: theme.border }]}>
                                                                        <View style={styles.adHeader}><Text style={[styles.adName, { color: theme.textMain }]}>{ad.name}</Text><View style={[styles.statusBadge, { backgroundColor: status.bg }]}><Text style={{ color: status.color, fontSize: 10, fontWeight: 'bold' }}>{status.text}</Text></View></View>
                                                                        <Text style={styles.adDetail}><Calendar size={12} color="#9ca3af"/> {ad.startDate||'?'} ~ {ad.endDate||'至今'}</Text>
                                                                        {ad.cost && <Text style={styles.adDetail}><DollarSign size={12} color="#9ca3af"/> {Number(ad.cost).toLocaleString()}</Text>}
                                                                        <View style={styles.adActions}>
                                                                            <TouchableOpacity onPress={() => onManageAd(project, ad)} style={styles.adBtn}><Edit2 color="#3b82f6" size={14}/></TouchableOpacity>
                                                                            <TouchableOpacity onPress={() => Alert.alert('確認', '刪除廣告？', [{text:'取消'}, {text:'刪除', onPress:()=>triggerDeleteAd(ad.id||ad.name)}])} style={styles.adBtn}><Trash2 color="#ef4444" size={14}/></TouchableOpacity>
                                                                        </View>
                                                                    </View>
                                                                );
                                                            })}
                                                        </View>
                                                    )}
                                                </View>
                                            )}
                                        </View>
                                    </View>
                                );
                            })}
                            {projList.length === 0 && <Text style={{ textAlign: 'center', color: '#9ca3af', paddingVertical: 20 }}>此區域尚無案場</Text>}
                        </View>
                    </View>
                );
            })}
        </View>
    );
};

const styles = StyleSheet.create({
    container: { gap: 16 }, card: { padding: 16, borderRadius: 20, borderWidth: 1 },
    cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 8 }, cardTitle: { fontSize: 16, fontWeight: 'bold' },
    inputRow: { flexDirection: 'row', gap: 8, marginTop: 12, marginBottom: 12 },
    input: { flex: 1, borderWidth: 1, borderRadius: 12, paddingHorizontal: 12, height: 44 },
    addBtn: { width: 44, height: 44, backgroundColor: '#2563eb', borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
    regionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingBottom: 12, borderBottomWidth: 1 },
    regionTitle: { fontSize: 20, fontWeight: '900' }, delIconBtn: { padding: 8 },
    projectsGrid: { gap: 12 }, projectCard: { padding: 12, borderRadius: 16, borderWidth: 1 },
    projHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
    projTitle: { fontSize: 16, fontWeight: 'bold' }, projActions: { gap: 8 },
    addAdBtn: { backgroundColor: '#2563eb', flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 6, paddingVertical: 10, borderRadius: 12 },
    addAdText: { color: 'white', fontWeight: 'bold', fontSize: 14 },
    adsBox: { borderWidth: 1, borderRadius: 12, overflow: 'hidden' },
    adsToggle: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 12 },
    adsCount: { fontSize: 12, fontWeight: 'bold' }, adsList: { borderTopWidth: 1, paddingHorizontal: 12 },
    adItem: { paddingVertical: 12, borderBottomWidth: 1 }, adHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
    adName: { fontSize: 14, fontWeight: 'bold' }, statusBadge: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 },
    adDetail: { fontSize: 12, color: '#6b7280', marginTop: 2 }, adActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 12, marginTop: 8 },
    adBtn: { padding: 4 }
});

export default ProjectsPanel;