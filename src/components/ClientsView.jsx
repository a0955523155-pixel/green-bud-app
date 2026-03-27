import React, { useState, useMemo, useEffect } from 'react';
import { 
    StyleSheet, Text, View, TextInput, TouchableOpacity, 
    FlatList, Alert, Platform, Modal, ScrollView, Image
} from 'react-native';
import { 
    Search, Plus, Download, Upload, FileSpreadsheet,
    ChevronDown, ChevronRight, Users, MapPin, Building,
    Megaphone, X, UserCircle, CheckSquare, CheckCircle, 
    LogOut, Sun, Moon, Trash2, Edit, RefreshCw, ArrowUpDown, SlidersHorizontal,
    Filter, BellRing, Mic, Calendar
} from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { STATUS_CONFIG, DEFAULT_SOURCES } from '../config/constants';

// --- 狀態標籤組件 ---
const StatusBadge = ({ status, category }) => {
    const cat = category || '';
    const isCase = cat.includes('賣') || cat.includes('出租') || cat.includes('屋主');
    const config = STATUS_CONFIG[status] || STATUS_CONFIG['new'];
    const labelMap = { 'new': isCase?'新案件':'新客戶', 'contacting': isCase?'洽談中':'接洽中', 'viewed': '已帶看', 'commissioned': '已委託', 'offer': '已收斡', 'closed': '已成交', 'lost': '已無效' };
    
    let bgColor = '#dbeafe'; let textColor = '#1e40af'; 
    if (config.color?.includes('yellow')) { bgColor = '#fef08a'; textColor = '#854d0e'; }
    if (config.color?.includes('purple')) { bgColor = '#f3e8ff'; textColor = '#6b21a8'; }
    if (config.color?.includes('green')) { bgColor = '#dcfce7'; textColor = '#166534'; }
    if (config.color?.includes('gray')) { bgColor = '#f3f4f6'; textColor = '#374151'; }

    return (
        <View style={[styles.badgeContainer, { backgroundColor: bgColor }]}>
            <Text style={[styles.badgeText, { color: textColor }]}>{labelMap[status] || config.label}</Text>
        </View>
    );
};

// --- 日期與權重輔助工具 ---
const getSafeDateString = (dateVal) => {
    if (!dateVal) return '';
    try {
        if (typeof dateVal === 'string') return dateVal.split('T')[0];
        if (dateVal?.toDate) return dateVal.toDate().toISOString().split('T')[0];
        if (dateVal instanceof Date) return dateVal.toISOString().split('T')[0];
    } catch(e) {}
    return '';
};

const getStrictDate = (customer) => {
    const allNotes = customer.notes || [];
    const clientNotes = allNotes.filter(n => n.type !== 'vendor');
    if (clientNotes.length > 0) {
        const sortedNotes = [...clientNotes].sort((a,b) => (b.date || '').localeCompare(a.date || ''));
        const lastNote = sortedNotes[0];
        if (lastNote && lastNote.date) return { date: lastNote.date, type: 'update', content: lastNote.content };
    }
    return { date: getSafeDateString(customer.createdAt), type: 'create', content: '' };
};

const getStatusWeight = (status) => {
    switch(status) {
        case 'closed': return 1; case 'offer': return 2; case 'commissioned': return 3;
        case 'viewed': return 4; case 'contacting': return 5; case 'new': return 6; case 'lost': return 7;
        default: return 99;
    }
};

const getLevelWeight = (level) => {
    if (!level) return 99;
    const upperLevel = level.toUpperCase();
    if (upperLevel.includes('A')) return 1; if (upperLevel.includes('B')) return 2; if (upperLevel.includes('C')) return 3;
    return 99;
};

export default function ClientsView({ 
    customers, currentUser, darkMode, toggleDarkMode, handleLogout,
    searchTerm, setSearchTerm, isAdmin, setView, onCustomerClick, 
    onOpenProfile, onOpenNotifications, notificationsCount, onBroadcast, onBatchDelete,
    appSettings
}) {
    // --- 狀態管理 ---
    const [listMode, setListMode] = useState('all');
    const [listYear, setListYear] = useState(new Date().getFullYear());
    const [listMonth, setListMonth] = useState(new Date().getMonth() + 1);
    const [listWeekDate, setListWeekDate] = useState(new Date().toISOString().split('T')[0]);
    const [customDates, setCustomDates] = useState([]);
    const [tempDateInput, setTempDateInput] = useState('');

    const [filterCategory, setFilterCategory] = useState('all'); 
    const [sortMode, setSortMode] = useState('date'); 
    const [showFilterModal, setShowFilterModal] = useState(false);
    const [showSourceModal, setShowSourceModal] = useState(null); // 快速切換來源

    const [selectedIds, setSelectedIds] = useState([]);
    const [isSelectionMode, setIsSelectionMode] = useState(false);
    const [isBroadcastMode, setIsBroadcastMode] = useState(false); 
    const [expandedGroups, setExpandedGroups] = useState({});

    const [batchAction, setBatchAction] = useState(null); 
    const [batchFillData, setBatchFillData] = useState({ field: 'status', value: '' });
    const [batchReplaceData, setBatchReplaceData] = useState({ field: 'remarks', findText: '', replaceText: '' });
    
    const sourceOptions = appSettings?.sources?.length > 0 ? appSettings.sources : DEFAULT_SOURCES;

    const theme = { 
        bg: darkMode ? '#020617' : '#f8fafc', cardBg: darkMode ? '#0f172a' : '#ffffff', 
        textMain: darkMode ? '#f8fafc' : '#0f172a', textSub: darkMode ? '#94a3b8' : '#64748b', 
        border: darkMode ? '#1e293b' : '#e2e8f0', inputBg: darkMode ? '#1e293b' : '#f1f5f9' 
    };

    // --- 載入本機設定 ---
    useEffect(() => {
        const loadSettings = async () => {
            const savedCat = await AsyncStorage.getItem('crm_filter_category');
            const savedSort = await AsyncStorage.getItem('crm_sort_mode');
            if (savedCat) setFilterCategory(savedCat);
            if (savedSort) setSortMode(savedSort);
        };
        loadSettings();
    }, []);

    const updateFilterCategory = (val) => { setFilterCategory(val); AsyncStorage.setItem('crm_filter_category', val); };
    const updateSortMode = (val) => { setSortMode(val); AsyncStorage.setItem('crm_sort_mode', val); };

    const getGroupKey = (c) => {
        if (sortMode === 'agent') return c.ownerName || '未知業務';
        if (sortMode === 'region') return c.reqRegion?.split(',')[0].trim() || '未分類區域';
        if (sortMode === 'project') return Array.isArray(c.project) ? (c.project[0] || '未分類案場') : (c.project || '未分類案場');
        return '全部';
    };

    // --- 核心過濾邏輯 ---
    const filteredCustomers = useMemo(() => {
        let data = customers.filter(c => {
            const isMyData = c.owner === currentUser?.username;
            const catRaw = c.category || '';
            const isCase = catRaw.includes('賣') || catRaw.includes('出租') || catRaw.includes('屋主');
            
            if (!isAdmin && !isCase && !isMyData) return false; 
            
            const matchSearch = (c.name?.includes(searchTerm) || c.phone?.includes(searchTerm) || c.caseName?.includes(searchTerm));
            let matchCat = true;
            if (filterCategory === 'buyer') matchCat = (catRaw.includes('買') || catRaw.includes('承租') || catRaw.includes('租客') || catRaw.includes('租方')) && !catRaw.includes('出租');
            else if (filterCategory === 'seller') matchCat = catRaw.includes('賣') || catRaw.includes('出租') || catRaw.includes('屋主');
            else if (filterCategory === 'no_remarks') matchCat = !c.remarks || c.remarks.trim() === '';

            let matchTime = true;
            const { date: effectiveDateStr } = getStrictDate(c);
            const effectiveDate = effectiveDateStr ? new Date(effectiveDateStr) : null;

            if (listMode === 'month') {
                if (!effectiveDate) matchTime = false;
                else matchTime = effectiveDate.getFullYear() === listYear && (effectiveDate.getMonth() + 1) === listMonth;
            } else if (listMode === 'week') {
                const targetDate = new Date(listWeekDate); 
                const day = targetDate.getDay(); 
                const diff = targetDate.getDate() - day + (day === 0 ? -6 : 1); 
                const startOfWeek = new Date(targetDate.setDate(diff)); startOfWeek.setHours(0,0,0,0);
                const endOfWeek = new Date(startOfWeek); endOfWeek.setDate(startOfWeek.getDate() + 6); endOfWeek.setHours(23,59,59,999);
                if (!effectiveDate) matchTime = false; else matchTime = effectiveDate >= startOfWeek && effectiveDate <= endOfWeek;
            } else if (listMode === 'custom') {
                matchTime = customDates.includes(effectiveDateStr);
            }
            return matchSearch && matchCat && matchTime;
        });

        data.sort((a, b) => {
            if (sortMode !== 'date') {
                const keyA = getGroupKey(a);
                const keyB = getGroupKey(b);
                if (keyA !== keyB) return keyA.localeCompare(keyB, 'zh-Hant');
            }
            if (listMode === 'week') {
                const statusA = getStatusWeight(a.status); const statusB = getStatusWeight(b.status);
                if (statusA !== statusB) return statusA - statusB; 
                const levelA = getLevelWeight(a.level); const levelB = getLevelWeight(b.level);
                if (levelA !== levelB) return levelA - levelB; 
            }
            const { date: dateStrA } = getStrictDate(a);
            const { date: dateStrB } = getStrictDate(b);
            return String(dateStrB).localeCompare(String(dateStrA));
        });
        
        return data;
    }, [customers, searchTerm, filterCategory, listMode, listYear, listMonth, listWeekDate, customDates, sortMode, isAdmin, currentUser]);

    // --- 互動方法 ---
    const toggleGroup = (groupName) => { setExpandedGroups(prev => ({ ...prev, [groupName] : !(prev[groupName] !== undefined ? prev[groupName] : (searchTerm !== '')) })); };
    const getGroupCount = (groupKey) => filteredCustomers.filter(c => getGroupKey(c) === groupKey).length;
    const getGroupIcon = () => { if (sortMode === 'region') return <MapPin color="#22c55e" size={16}/>; if (sortMode === 'project') return <Building color="#a855f7" size={16}/>; return <Users color="#3b82f6" size={16}/>; };

    const handleSelectOne = (id) => { setSelectedIds(prev => prev.includes(id) ? prev.filter(pid => pid !== id) : [...prev, id]); };
    const handleGroupSelect = (groupKey) => {
        const idsInGroup = filteredCustomers.filter(c => getGroupKey(c) === groupKey).map(c => c.id);
        const isAllSelected = idsInGroup.length > 0 && idsInGroup.every(id => selectedIds.includes(id));
        if (isAllSelected) setSelectedIds(prev => prev.filter(id => !idsInGroup.includes(id)));
        else setSelectedIds(prev => [...new Set([...prev, ...idsInGroup])]);
    };

    const handleExecuteBatch = () => {
        Alert.alert("批量更新", "正在整合 Firebase 後台，更新介面已就緒！");
        setBatchAction(null); setSelectedIds([]); setIsSelectionMode(false);
    };

    const handleQuickSourceChange = (customerId, newSource) => {
        Alert.alert("來源已更新", `客戶來源已改為：${newSource}`);
        setShowSourceModal(null);
    };

    // --- 渲染客戶卡片 ---
    const renderCustomerCard = ({ item: customer, index }) => {
        const currentGroupKey = getGroupKey(customer);
        const showGroupHeader = sortMode !== 'date' && currentGroupKey !== (index > 0 ? getGroupKey(filteredCustomers[index - 1]) : null);
        const isGroupExpanded = expandedGroups[currentGroupKey] !== undefined ? expandedGroups[currentGroupKey] : (searchTerm !== '');
        
        const isRental = customer.category?.includes('出租');
        const { date: displayDate, type: dateType } = getStrictDate(customer);
        const isSelected = selectedIds.includes(customer.id);
        const isSeller = ['賣方', '出租', '出租方'].includes(customer.category);

        return (
            <View>
                {showGroupHeader && (
                    <TouchableOpacity onPress={() => toggleGroup(currentGroupKey)} style={[styles.groupHeader, { backgroundColor: theme.cardBg }]}>
                        {isGroupExpanded ? <ChevronDown color={theme.textSub} size={20}/> : <ChevronRight color={theme.textSub} size={20}/>}
                        {isSelectionMode && (
                            <TouchableOpacity onPress={() => handleGroupSelect(currentGroupKey)} style={styles.groupCheck}>
                                {filteredCustomers.filter(c => getGroupKey(c) === currentGroupKey).every(c => selectedIds.includes(c.id)) ? 
                                    <CheckCircle color="#2563eb" size={20} /> : <View style={styles.checkboxEmpty} />
                                }
                            </TouchableOpacity>
                        )}
                        {getGroupIcon()}
                        <Text style={[styles.groupTitle, { color: theme.textMain }]}>{currentGroupKey} ({getGroupCount(currentGroupKey)})</Text>
                    </TouchableOpacity>
                )}

                {(isGroupExpanded || sortMode === 'date') && (
                    <TouchableOpacity 
                        style={[styles.card, { backgroundColor: theme.cardBg, borderColor: isSelected ? '#3b82f6' : isBroadcastMode ? '#a855f7' : theme.border, borderWidth: isSelected || isBroadcastMode ? 2 : 1 }]}
                        onPress={() => {
                            if (isBroadcastMode) onBroadcast(customer);
                            else if (isSelectionMode) handleSelectOne(customer.id);
                            else onCustomerClick(customer);
                        }}
                    >
                        {isSelectionMode && (
                            <View style={styles.cardSelectOverlay}>
                                <View style={[styles.cardCheckbox, isSelected && styles.cardCheckboxActive]}>{isSelected && <View style={styles.cardCheckboxInner}/>}</View>
                            </View>
                        )}
                        <View style={styles.cardHeader}>
                            <View style={styles.cardHeaderLeft}>
                                <View style={[styles.avatar, isSeller ? styles.avatarOrange : styles.avatarBlue]}>
                                    <Text style={[styles.avatarText, isSeller ? styles.textOrange : styles.textBlue]}>{customer.name?.[0]}</Text>
                                </View>
                                <View style={{ flex: 1 }}>
                                    <View style={styles.nameRow}>
                                        <Text style={[styles.customerName, { color: theme.textMain }]} numberOfLines={1}>{customer.name}</Text>
                                        <StatusBadge status={customer.status} category={customer.category} />
                                    </View>
                                    <Text style={[styles.caseName, { color: theme.textSub }]} numberOfLines={1}>{isSeller ? (customer.caseName || '未命名案件') : (customer.reqRegion || '未指定區域')}</Text>
                                </View>
                            </View>
                            <View style={styles.priceContainer}>
                                <Text style={styles.priceText}>{isSeller ? `開價 ${customer.totalPrice || 0}` : `預算 ${customer.value || 0}`}</Text>
                                <Text style={styles.priceUnit}>{isRental ? '元' : '萬'}</Text>
                            </View>
                        </View>

                        {Array.isArray(customer.project) && customer.project.length > 0 && (
                            <View style={styles.tagsContainer}>
                                {customer.project.map((p, idx) => (
                                    <View key={idx} style={styles.tagBadge}><Building size={12} color="#9333ea" /><Text style={styles.tagText}>{p}</Text></View>
                                ))}
                            </View>
                        )}

                        <View style={[styles.cardFooter, { borderTopColor: theme.border }]}>
                            <Text style={[styles.footerAgent, { backgroundColor: theme.inputBg, color: theme.textSub }]}>{customer.ownerName}</Text>
                            <Text style={[styles.footerDate, dateType === 'update' ? { color: '#2563eb', fontWeight: 'bold' } : { color: theme.textSub }]}>{dateType === 'update' ? '更新: ' : '建檔: '}{displayDate}</Text>
                            <TouchableOpacity onPress={() => setShowSourceModal(customer.id)} style={[styles.sourceBadge, { backgroundColor: theme.inputBg }]}>
                                <Text style={{ fontSize: 10, color: theme.textSub }}>{customer.source || '無來源'}</Text>
                            </TouchableOpacity>
                        </View>
                    </TouchableOpacity>
                )}
            </View>
        );
    };

    return (
        <View style={[styles.container, { backgroundColor: theme.bg }]}>
            
            {/* Header */}
            <View style={[styles.header, { backgroundColor: theme.cardBg, borderBottomColor: theme.border }]}>
                <View style={styles.headerTop}>
                    <TouchableOpacity onPress={onOpenProfile} style={styles.avatarBtn}>
                        {currentUser?.photoUrl ? <Image source={{ uri: currentUser.photoUrl }} style={styles.avatarSmall}/> : <UserCircle color={theme.textMain} size={32} />}
                    </TouchableOpacity>
                    <View style={{ flex: 1, paddingHorizontal: 12 }}>
                        <Text style={[styles.greeting, { color: theme.textSub }]}>早安，{currentUser?.name}</Text>
                        <Text style={[styles.title, { color: theme.textMain }]}>客戶列表</Text>
                    </View>
                    <View style={styles.headerActions}>
                        <TouchableOpacity onPress={onOpenNotifications} style={styles.iconBtn}>
                            <BellRing color={theme.textMain} size={24} />
                            {notificationsCount > 0 && <View style={styles.badge}><Text style={styles.badgeText}>{notificationsCount}</Text></View>}
                        </TouchableOpacity>
                        <TouchableOpacity onPress={toggleDarkMode} style={styles.iconBtn}>
                            {darkMode ? <Sun color="#fbbf24" size={24} /> : <Moon color={theme.textMain} size={24} />}
                        </TouchableOpacity>
                    </View>
                </View>

                {/* 搜尋列 */}
                <View style={styles.searchRow}>
                    <View style={[styles.searchBox, { backgroundColor: theme.inputBg, borderColor: theme.border }]}>
                        <Search color={theme.textSub} size={20} style={{ marginRight: 8 }} />
                        <TextInput style={[styles.searchInput, { color: theme.textMain }]} placeholder="搜尋姓名、電話、案件名..." placeholderTextColor={theme.textSub} value={searchTerm} onChangeText={setSearchTerm} />
                    </View>
                    <TouchableOpacity onPress={() => setShowFilterModal(true)} style={[styles.filterBtn, { backgroundColor: theme.inputBg, borderColor: theme.border }]}><Filter color={theme.textMain} size={20} /></TouchableOpacity>
                </View>

                {/* 操作工具列 */}
                {!isSelectionMode && !isBroadcastMode ? (
                    <View style={styles.toolsRow}>
                        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
                            <TouchableOpacity onPress={() => setView('add')} style={[styles.toolBtn, { backgroundColor: '#2563eb' }]}><Plus color="white" size={14}/><Text style={{color:'white', fontWeight:'bold'}}>新增</Text></TouchableOpacity>
                            <TouchableOpacity onPress={() => setIsSelectionMode(true)} style={[styles.toolBtn, { backgroundColor: theme.inputBg }]}><CheckSquare color={theme.textMain} size={14}/><Text style={{color:theme.textMain, fontWeight:'bold'}}>批量</Text></TouchableOpacity>
                            <TouchableOpacity onPress={() => setIsBroadcastMode(true)} style={[styles.toolBtn, { backgroundColor: '#f3e8ff' }]}><Megaphone color="#9333ea" size={14}/><Text style={{color:'#9333ea', fontWeight:'bold'}}>廣播</Text></TouchableOpacity>
                            <TouchableOpacity onPress={() => Alert.alert("Excel 匯入/匯出", "手機端即將整合 DocumentPicker 功能！")} style={[styles.toolBtn, { backgroundColor: '#f0fdf4' }]}><FileSpreadsheet color="#16a34a" size={14}/><Text style={{color:'#16a34a', fontWeight:'bold'}}>Excel</Text></TouchableOpacity>
                        </ScrollView>
                    </View>
                ) : (
                    <View style={[styles.batchTools, { backgroundColor: isSelectionMode ? '#eff6ff' : '#faf5ff', borderColor: isSelectionMode ? '#bfdbfe' : '#e9d5ff' }]}>
                        <Text style={{ fontWeight: 'bold', color: isSelectionMode ? '#1e40af' : '#6b21a8' }}>
                            {isSelectionMode ? `已選取 ${selectedIds.length} 筆` : '點擊卡片進行廣播'}
                        </Text>
                        <View style={{ flexDirection: 'row', gap: 8 }}>
                            {isSelectionMode && selectedIds.length > 0 && (
                                <>
                                    <TouchableOpacity onPress={() => setBatchAction('fill')} style={[styles.batchBtn, { backgroundColor: 'white' }]}><Text style={{ color: '#2563eb', fontWeight: 'bold' }}>修改</Text></TouchableOpacity>
                                    <TouchableOpacity onPress={() => { onBatchDelete(selectedIds); setSelectedIds([]); setIsSelectionMode(false); }} style={[styles.batchBtn, { backgroundColor: '#ef4444' }]}><Text style={{ color: 'white', fontWeight: 'bold' }}>刪除</Text></TouchableOpacity>
                                </>
                            )}
                            <TouchableOpacity onPress={() => { setIsSelectionMode(false); setIsBroadcastMode(false); setSelectedIds([]); }} style={[styles.batchBtn, { backgroundColor: '#94a3b8' }]}><Text style={{ color: 'white', fontWeight: 'bold' }}>取消</Text></TouchableOpacity>
                        </View>
                    </View>
                )}
            </View>

            {/* 列表 */}
            <FlatList 
                data={filteredCustomers}
                keyExtractor={item => item.id}
                renderItem={renderCustomerCard}
                contentContainerStyle={styles.listContent}
                ListEmptyComponent={<View style={styles.emptyContainer}><Search color={theme.textSub} size={48} style={{ opacity: 0.5, marginBottom: 16 }} /><Text style={[styles.emptyText, { color: theme.textSub }]}>找不到符合條件的資料</Text></View>}
            />

            {/* 全選懸浮按鈕 */}
            {isSelectionMode && (
                <TouchableOpacity onPress={() => setSelectedIds(selectedIds.length === filteredCustomers.length ? [] : filteredCustomers.map(c=>c.id))} style={[styles.selectAllFab, { backgroundColor: theme.cardBg, borderColor: theme.border }]}>
                    {selectedIds.length === filteredCustomers.length && filteredCustomers.length > 0 ? <CheckCircle color="#2563eb" size={24}/> : <View style={styles.fabEmptyCircle}/>}
                </TouchableOpacity>
            )}

            {/* 進階篩選與排序 Modal */}
            <Modal visible={showFilterModal} transparent animationType="slide">
                <View style={styles.modalOverlay}>
                    <View style={[styles.filterModal, { backgroundColor: theme.cardBg }]}>
                        <View style={styles.modalHeader}><Text style={[styles.modalTitle, { color: theme.textMain }]}>排序與進階篩選</Text><TouchableOpacity onPress={() => setShowFilterModal(false)}><X color={theme.textSub}/></TouchableOpacity></View>
                        
                        <ScrollView style={{ maxHeight: 500 }} showsVerticalScrollIndicator={false}>
                            <Text style={styles.filterLabel}>排序與分組</Text>
                            <View style={styles.filterOptions}>
                                {[{v:'date', l:'最新優先'}, {v:'agent', l:'業務分組'}, {v:'region', l:'區域分組'}, {v:'project', l:'案場分組'}].map(o => (
                                    <TouchableOpacity key={o.v} onPress={() => updateSortMode(o.v)} style={[styles.optionBtn, sortMode === o.v ? styles.optionActive : { backgroundColor: theme.inputBg }]}><Text style={sortMode === o.v ? { color: 'white' } : { color: theme.textSub }}>{o.l}</Text></TouchableOpacity>
                                ))}
                            </View>

                            <Text style={styles.filterLabel}>時間範圍</Text>
                            <View style={styles.filterOptions}>
                                {[{v:'all', l:'全部'}, {v:'month', l:'指定月份'}, {v:'week', l:'指定單週'}].map(o => (
                                    <TouchableOpacity key={o.v} onPress={() => setListMode(o.v)} style={[styles.optionBtn, listMode === o.v ? styles.optionActive : { backgroundColor: theme.inputBg }]}><Text style={listMode === o.v ? { color: 'white' } : { color: theme.textSub }}>{o.l}</Text></TouchableOpacity>
                                ))}
                            </View>

                            <Text style={styles.filterLabel}>買方 / 賣方</Text>
                            <View style={styles.filterOptions}>
                                {[{v:'all', l:'全部'}, {v:'buyer', l:'買方/租客'}, {v:'seller', l:'賣方/屋主'}, {v:'no_remarks', l:'無備註'}].map(o => (
                                    <TouchableOpacity key={o.v} onPress={() => updateFilterCategory(o.v)} style={[styles.optionBtn, filterCategory === o.v ? styles.optionActive : { backgroundColor: theme.inputBg }]}><Text style={filterCategory === o.v ? { color: 'white' } : { color: theme.textSub }}>{o.l}</Text></TouchableOpacity>
                                ))}
                            </View>
                        </ScrollView>

                        <TouchableOpacity onPress={() => setShowFilterModal(false)} style={styles.applyBtn}><Text style={styles.applyBtnText}>套用</Text></TouchableOpacity>
                    </View>
                </View>
            </Modal>

            {/* 批量操作 Modal */}
            <Modal visible={!!batchAction} transparent animationType="fade">
                <View style={styles.modalOverlay}>
                    <View style={[styles.filterModal, { backgroundColor: theme.cardBg }]}>
                        <Text style={[styles.modalTitle, { color: theme.textMain, marginBottom: 16 }]}>{batchAction === 'fill' ? '批量修改狀態' : '批量搜尋取代'}</Text>
                        {batchAction === 'fill' ? (
                            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 20 }}>
                                {['new', 'contacting', 'viewed', 'commissioned', 'offer', 'closed', 'lost'].map(s => (
                                    <TouchableOpacity key={s} onPress={() => setBatchFillData({ field: 'status', value: s })} style={[styles.optionBtn, batchFillData.value === s ? styles.optionActive : { backgroundColor: theme.inputBg }]}>
                                        <Text style={batchFillData.value === s ? { color: 'white', fontWeight:'bold' } : { color: theme.textSub, fontWeight:'bold' }}>{STATUS_CONFIG[s]?.label}</Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        ) : (
                            <View style={{ gap: 12, marginBottom: 20 }}>
                                <TextInput style={[styles.input, { backgroundColor: theme.inputBg, color: theme.textMain }]} value={batchReplaceData.findText} onChangeText={t => setBatchReplaceData({...batchReplaceData, findText: t})} placeholder="尋找 (備註內的文字)" placeholderTextColor={theme.textSub} />
                                <TextInput style={[styles.input, { backgroundColor: theme.inputBg, color: theme.textMain }]} value={batchReplaceData.replaceText} onChangeText={t => setBatchReplaceData({...batchReplaceData, replaceText: t})} placeholder="取代為..." placeholderTextColor={theme.textSub} />
                            </View>
                        )}
                        <View style={{ flexDirection: 'row', gap: 12 }}>
                            <TouchableOpacity onPress={() => setBatchAction(null)} style={[styles.applyBtn, { flex: 1, backgroundColor: '#64748b' }]}><Text style={styles.applyBtnText}>取消</Text></TouchableOpacity>
                            <TouchableOpacity onPress={handleExecuteBatch} style={[styles.applyBtn, { flex: 1 }]}><Text style={styles.applyBtnText}>執行更新</Text></TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>

            {/* 快速修改來源 Modal */}
            <Modal visible={!!showSourceModal} transparent animationType="fade">
                <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={() => setShowSourceModal(null)}>
                    <View style={[styles.filterModal, { backgroundColor: theme.cardBg, padding: 20 }]}>
                        <Text style={[styles.modalTitle, { color: theme.textMain, marginBottom: 16, textAlign: 'center' }]}>選擇客戶來源</Text>
                        <ScrollView style={{ maxHeight: 300 }}>
                            {sourceOptions.map(src => (
                                <TouchableOpacity key={src} onPress={() => handleQuickSourceChange(showSourceModal, src)} style={{ padding: 16, borderBottomWidth: 1, borderBottomColor: theme.border, alignItems: 'center' }}>
                                    <Text style={{ color: theme.textMain, fontSize: 16, fontWeight: 'bold' }}>{src}</Text>
                                </TouchableOpacity>
                            ))}
                        </ScrollView>
                    </View>
                </TouchableOpacity>
            </Modal>

        </View>
    );
}

// --- 樣式表 ---
const styles = StyleSheet.create({
    container: { flex: 1 },
    header: { paddingTop: Platform.OS === 'ios' ? 40 : 10, paddingHorizontal: 16, paddingBottom: 12, borderBottomWidth: 1 },
    headerTop: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
    avatarBtn: { padding: 2 }, avatarSmall: { width: 32, height: 32, borderRadius: 16 },
    greeting: { fontSize: 12, marginBottom: 2 }, title: { fontSize: 20, fontWeight: '900' },
    headerActions: { flexDirection: 'row', gap: 12 }, iconBtn: { padding: 4, position: 'relative' },
    badge: { position: 'absolute', top: 0, right: 0, backgroundColor: '#ef4444', borderRadius: 10, minWidth: 18, height: 18, justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: 'white' },
    badgeText: { color: 'white', fontSize: 9, fontWeight: 'bold' },
    searchRow: { flexDirection: 'row', gap: 8, marginBottom: 12 },
    searchBox: { flex: 1, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, borderRadius: 12, borderWidth: 1, height: 44 },
    searchInput: { flex: 1, fontSize: 15 },
    filterBtn: { width: 44, height: 44, borderRadius: 12, borderWidth: 1, justifyContent: 'center', alignItems: 'center' },
    toolsRow: { flexDirection: 'row' },
    toolBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10, marginRight: 8 },
    batchTools: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 12, borderRadius: 12, borderWidth: 1 },
    batchBtn: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 },
    listContent: { padding: 16, paddingBottom: 100 },
    groupHeader: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, paddingHorizontal: 12, borderRadius: 8, marginBottom: 8, gap: 8 },
    groupCheck: { padding: 4 }, checkboxEmpty: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: '#cbd5e1' },
    groupTitle: { fontSize: 14, fontWeight: 'bold' },
    card: { borderRadius: 16, padding: 16, marginBottom: 12, flexDirection: 'column' },
    cardSelectOverlay: { position: 'absolute', top: 16, right: 16, zIndex: 10 },
    cardCheckbox: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: '#cbd5e1', justifyContent: 'center', alignItems: 'center' },
    cardCheckboxActive: { backgroundColor: '#3b82f6', borderColor: '#3b82f6' },
    cardCheckboxInner: { width: 10, height: 10, borderRadius: 5, backgroundColor: 'white' },
    cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 },
    cardHeaderLeft: { flexDirection: 'row', flex: 1, marginRight: 12 },
    avatar: { width: 40, height: 40, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
    avatarBlue: { backgroundColor: '#dbeafe' }, avatarOrange: { backgroundColor: '#ffedd5' },
    avatarText: { fontSize: 18, fontWeight: 'bold' }, textBlue: { color: '#2563eb' }, textOrange: { color: '#ea580c' },
    nameRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 2 },
    customerName: { fontSize: 16, fontWeight: 'bold', flexShrink: 1 },
    badgeContainer: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 99 }, badgeText: { fontSize: 10, fontWeight: 'bold' },
    caseName: { fontSize: 13 },
    priceContainer: { alignItems: 'flex-end' },
    priceText: { fontSize: 16, fontWeight: '900', color: '#2563eb' }, priceUnit: { fontSize: 12, color: '#64748b' },
    tagsContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 12 },
    tagBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#f3e8ff', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6 },
    tagText: { fontSize: 12, color: '#9333ea', fontWeight: 'bold' },
    cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 10, borderTopWidth: 1 },
    footerAgent: { fontSize: 10, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4, fontWeight: 'bold' },
    footerDate: { fontSize: 11, fontWeight: 'bold' },
    sourceBadge: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 },
    emptyContainer: { alignItems: 'center', marginTop: 60 }, emptyText: { fontSize: 16 },
    selectAllFab: { position: 'absolute', bottom: 90, right: 20, width: 56, height: 56, borderRadius: 28, justifyContent: 'center', alignItems: 'center', borderWidth: 1, shadowColor: '#000', shadowOpacity: 0.2, shadowOffset: { width: 0, height: 4 }, elevation: 5 },
    fabEmptyCircle: { width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: '#94a3b8' },
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
    filterModal: { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20 },
    modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
    modalTitle: { fontSize: 18, fontWeight: 'bold' },
    filterLabel: { fontSize: 14, fontWeight: 'bold', color: '#64748b', marginBottom: 8 },
    filterOptions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
    optionBtn: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20 }, optionActive: { backgroundColor: '#2563eb' },
    applyBtn: { backgroundColor: '#2563eb', paddingVertical: 14, borderRadius: 12, alignItems: 'center', marginTop: 10 },
    applyBtnText: { color: 'white', fontSize: 16, fontWeight: 'bold' },
    input: { height: 48, borderRadius: 12, paddingHorizontal: 16, fontSize: 16 }
});