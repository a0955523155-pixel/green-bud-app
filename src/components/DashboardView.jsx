import React, { useState } from 'react';
import { 
    StyleSheet, Text, View, ScrollView, TouchableOpacity, 
    Platform, Dimensions, Modal
} from 'react-native';
import { 
    LayoutDashboard, BarChart2, AlertTriangle, LayoutGrid, Monitor, 
    DollarSign, Users, Settings, Menu, X, Sun, Moon, LogOut,
    ChevronRight, Calendar
} from 'lucide-react-native';

// ★ 引入所有子面板
import StatsCards from './dashboard/StatsCards';
import RankingList from './dashboard/RankingList';
import MonitorPanel from './dashboard/MonitorPanel';
import ProjectsPanel from './dashboard/ProjectsPanel';
import AdWallsPanel from './dashboard/AdWallsPanel';
import DealsPanel from './dashboard/DealsPanel';
import UsersPanel from './dashboard/UsersPanel';
import SettingsPanel from './dashboard/SettingsPanel';
import ROITable from './dashboard/ROITable';
import ShiftPanel from './dashboard/ShiftPanel';

const { width } = Dimensions.get('window');

const DashboardView = ({ 
    customers, isAdmin, isSuperAdmin, darkMode, toggleDarkMode, handleLogout, currentUser,
    dashTimeFrame, setDashTimeFrame, dashboardView, setDashboardView,
    statYear, setStatYear, statMonth, setStatMonth, statWeek, setStatWeek,
    dashboardStats, groupedExpiringItems,
    companyProjects, projectAds, newRegionName, setNewRegionName, newProjectNames, setNewProjectNames,
    onAddRegion, onDeleteRegion, onAddProject, onDeleteProject, onManageAd, triggerDeleteAd,
    adWalls, onAddOption, onDeleteOption, deals, allUsers, onSaveDeal, onDeleteDeal,
    shiftSettings, onSaveShiftSettings, onToggleUser, onDeleteUser, onEditUser,
    appSettings, tempAnnouncement, setTempAnnouncement, onSaveAnnouncement
}) => {
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    const theme = {
        bg: darkMode ? '#020617' : '#f8fafc',
        cardBg: darkMode ? '#0f172a' : '#ffffff',
        textMain: darkMode ? '#f8fafc' : '#0f172a',
        textSub: darkMode ? '#94a3b8' : '#64748b',
        border: darkMode ? '#1e293b' : '#e2e8f0',
        accent: '#2563eb'
    };

    const NavItem = ({ id, label, icon: Icon, color = theme.accent }) => (
        <TouchableOpacity 
            onPress={() => { setDashboardView(id); setIsMenuOpen(false); }} 
            style={[styles.navItem, { borderBottomColor: theme.border }, dashboardView === id && { backgroundColor: darkMode ? '#1e293b' : '#eff6ff' }]}
        >
            <View style={[styles.navIconBox, { backgroundColor: dashboardView === id ? color : 'transparent' }]}>
                <Icon color={dashboardView === id ? 'white' : theme.textSub} size={20} />
            </View>
            <Text style={[styles.navText, { color: dashboardView === id ? color : theme.textMain }]}>{label}</Text>
            {dashboardView === id && <ChevronRight color={color} size={18} />}
        </TouchableOpacity>
    );

    return (
        <View style={[styles.container, { backgroundColor: theme.bg }]}>
            {/* Header */}
            <View style={[styles.header, { backgroundColor: theme.cardBg, borderBottomColor: theme.border }]}>
                <View style={styles.headerTop}>
                    <View style={styles.titleRow}>
                        <LayoutDashboard color={theme.accent} size={24} />
                        <Text style={[styles.headerTitle, { color: theme.textMain }]}>管理後台</Text>
                    </View>
                    <View style={styles.headerActions}>
                        <TouchableOpacity onPress={toggleDarkMode} style={styles.iconBtn}>
                            {darkMode ? <Sun color="#fbbf24" size={22} /> : <Moon color={theme.textSub} size={22} />}
                        </TouchableOpacity>
                        <TouchableOpacity onPress={() => setIsMenuOpen(true)} style={styles.menuBtn}>
                            <Menu color="white" size={20} />
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Filter Bar */}
                <View style={styles.filterBar}>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
                        {['month', 'year', 'all'].map(t => (
                            <TouchableOpacity 
                                key={t} onPress={() => setDashTimeFrame(t)}
                                style={[styles.timeBtn, dashTimeFrame === t ? { backgroundColor: theme.accent } : { backgroundColor: theme.cardBg, borderColor: theme.border, borderWidth: 1 }]}
                            >
                                <Text style={[styles.timeBtnText, dashTimeFrame === t ? { color: 'white' } : { color: theme.textSub }]}>
                                    {t === 'month' ? '本月' : t === 'year' ? '年度' : '全部'}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>
                </View>
            </View>

            {/* Content Area - ★ 根據 dashboardView 顯示對應模組 */}
            <ScrollView style={styles.content} contentContainerStyle={{ padding: 16, paddingBottom: 100 }}>
                
                {dashboardView === 'stats' && (
                    <View style={{ gap: 16 }}>
                        <StatsCards stats={dashboardStats} darkMode={darkMode} />
                        <ROITable marketingStats={dashboardStats?.marketingStats} projectAds={projectAds} dashTimeFrame={dashTimeFrame} statYear={statYear} statMonth={statMonth} darkMode={darkMode} />
                        <RankingList agents={[]} darkMode={darkMode} />
                    </View>
                )}

                {dashboardView === 'monitor' && (
                    <MonitorPanel groupedItems={groupedExpiringItems} darkMode={darkMode} />
                )}

                {dashboardView === 'projects' && (
                    <ProjectsPanel 
                        companyProjects={companyProjects} projectAds={projectAds} 
                        newRegionName={newRegionName} setNewRegionName={setNewRegionName} 
                        newProjectNames={newProjectNames} setNewProjectNames={setNewProjectNames} 
                        onAddRegion={onAddRegion} onDeleteRegion={onDeleteRegion} 
                        onAddProject={onAddProject} onDeleteProject={onDeleteProject} 
                        onManageAd={onManageAd} triggerDeleteAd={triggerDeleteAd} 
                        darkMode={darkMode} 
                    />
                )}

                {dashboardView === 'adwalls' && (
                    <AdWallsPanel adWalls={adWalls} onAddOption={onAddOption} onDeleteOption={onDeleteOption} companyProjects={companyProjects} darkMode={darkMode} />
                )}

                {dashboardView === 'deals' && (
                    <DealsPanel deals={deals} allUsers={allUsers} onSave={onSaveDeal} onDelete={onDeleteDeal} darkMode={darkMode} />
                )}

                {dashboardView === 'shifts' && (
                    <ShiftPanel allUsers={allUsers} shiftSettings={shiftSettings} onSaveSettings={onSaveShiftSettings} darkMode={darkMode} />
                )}

                {dashboardView === 'users' && isSuperAdmin && (
                    <UsersPanel users={allUsers} isSuperAdmin={isSuperAdmin} onToggleUser={onToggleUser} onDeleteUser={onDeleteUser} onEditUser={onEditUser} darkMode={darkMode} />
                )}

                {dashboardView === 'settings' && isAdmin && (
                    <SettingsPanel appSettings={appSettings} onAddOption={onAddOption} onDeleteOption={onDeleteOption} tempAnnouncement={tempAnnouncement} setTempAnnouncement={setTempAnnouncement} onSaveAnnouncement={onSaveAnnouncement} darkMode={darkMode} />
                )}

            </ScrollView>

            {/* Navigation Drawer Modal */}
            <Modal visible={isMenuOpen} transparent animationType="slide" onRequestClose={() => setIsMenuOpen(false)}>
                <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={() => setIsMenuOpen(false)}>
                    <View style={[styles.menuDrawer, { backgroundColor: theme.cardBg }]}>
                        <View style={[styles.menuHeader, { borderBottomColor: theme.border }]}>
                            <Text style={[styles.menuTitle, { color: theme.textMain }]}>後台管理功能</Text>
                            <TouchableOpacity onPress={() => setIsMenuOpen(false)} style={styles.closeBtn}>
                                <X color={theme.textSub} size={24} />
                            </TouchableOpacity>
                        </View>
                        <ScrollView style={{ maxHeight: 400 }}>
                            <NavItem id="stats" label="數據概況" icon={BarChart2} />
                            <NavItem id="monitor" label="時效監控" icon={AlertTriangle} color="#ef4444" />
                            <NavItem id="projects" label="案件與廣告" icon={LayoutGrid} color="#9333ea" />
                            <NavItem id="adwalls" label="廣告牆" icon={Monitor} color="#a855f7" />
                            <NavItem id="deals" label="成交管理" icon={DollarSign} color="#16a34a" />
                            <NavItem id="shifts" label="自動排班" icon={Calendar} color="#f59e0b" />
                            {isSuperAdmin && <NavItem id="users" label="人員管理" icon={Users} color="#f97316" />}
                            {isAdmin && <NavItem id="settings" label="系統設定" icon={Settings} color="#64748b" />}
                        </ScrollView>
                    </View>
                </TouchableOpacity>
            </Modal>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1 },
    header: { paddingTop: Platform.OS === 'ios' ? 50 : 20, borderBottomWidth: 1 },
    headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12 },
    titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    headerTitle: { fontSize: 20, fontWeight: '900' },
    headerActions: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    iconBtn: { padding: 4 },
    menuBtn: { backgroundColor: '#2563eb', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10, flexDirection: 'row', alignItems: 'center' },
    filterBar: { paddingHorizontal: 16, paddingBottom: 12 },
    timeBtn: { paddingHorizontal: 16, paddingVertical: 6, borderRadius: 20 },
    timeBtnText: { fontSize: 12, fontWeight: 'bold' },
    content: { flex: 1 },
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
    menuDrawer: { borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingBottom: 40, overflow: 'hidden' },
    menuHeader: { flexDirection: 'row', justifyContent: 'space-between', padding: 20, borderBottomWidth: 1 },
    menuTitle: { fontSize: 18, fontWeight: 'bold' },
    navItem: { flexDirection: 'row', alignItems: 'center', padding: 16, borderBottomWidth: 1 },
    navIconBox: { width: 36, height: 36, borderRadius: 10, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
    navText: { fontSize: 16, fontWeight: 'bold', flex: 1 },
    closeBtn: { padding: 4 }
});

export default DashboardView;