import React, { useState, useEffect, useMemo } from 'react';
import { StyleSheet, Text, View, Alert, ActivityIndicator, TouchableOpacity } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Mic } from 'lucide-react-native';

import { auth, db } from './src/config/firebase';
import { onAuthStateChanged, signInAnonymously } from 'firebase/auth';
import { collection, onSnapshot, query, where, getDocs, doc, deleteDoc, updateDoc, addDoc, setDoc, serverTimestamp } from 'firebase/firestore';

import { appId, DEFAULT_SOURCES, DEFAULT_CATEGORIES, DEFAULT_LEVELS, DEFAULT_PROJECTS, SYSTEM_ANNOUNCEMENT } from './src/config/constants';

// --- 引入所有畫面元件 ---
import LoginScreen from './src/components/LoginScreen';
import ClientsView from './src/components/ClientsView';
import CustomerDetail from './src/components/CustomerDetail';
import CustomerForm from './src/components/CustomerForm';
import BottomNav from './src/components/BottomNav';
import VendorsView from './src/components/VendorsView'; 
import VendorDetailModal from './src/components/VendorDetailModal'; 
import DashboardView from './src/components/DashboardView'; 
import ProfileModal from './src/components/ProfileModal'; 
import Marquee from './src/components/Marquee';
import NotificationModal from './src/components/NotificationModal';
import DealForm from './src/components/DealForm';
import BroadcastOverlay from './src/components/BroadcastOverlay'; 
import MeetingMinutesModal from './src/components/MeetingMinutesModal'; 

// ==========================================
// 身份驗證邏輯
// ==========================================
const useAuth = () => {
    const [currentUser, setCurrentUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const timeoutId = setTimeout(() => setLoading(false), 5000);
        signInAnonymously(auth).catch(e => console.log(e));

        const unsubscribe = onAuthStateChanged(auth, async (u) => {
            try {
                const savedUser = await AsyncStorage.getItem('crm-user-profile');
                if (savedUser) setCurrentUser(JSON.parse(savedUser));
            } catch (e) { await AsyncStorage.removeItem('crm-user-profile'); }
            clearTimeout(timeoutId);
            setLoading(false);
        });
        return () => { clearTimeout(timeoutId); unsubscribe(); };
    }, []);

    const login = async (username, password) => {
        setLoading(true);
        try {
            const usersRef = collection(db, 'artifacts', appId, 'public', 'data', 'app_users');
            const q = query(usersRef, where("username", "==", username), where("password", "==", password));
            const snap = await getDocs(q);
            if (!snap.empty) {
                const userData = { id: snap.docs[0].id, ...snap.docs[0].data() };
                if (userData.status === 'suspended') { Alert.alert("拒絕登入", "帳號已被停權"); return false; }
                setCurrentUser(userData);
                await AsyncStorage.setItem('crm-user-profile', JSON.stringify(userData));
                return true;
            } else { Alert.alert("登入失敗", "帳號或密碼錯誤"); return false; }
        } catch (error) { Alert.alert("錯誤", "登入發生異常"); return false; } 
        finally { setLoading(false); }
    };

    const logout = async () => { setCurrentUser(null); await AsyncStorage.removeItem('crm-user-profile'); setLoading(false); };
    return { currentUser, setCurrentUser, loading, login, logout };
};

// ==========================================
// 數據庫與共用邏輯 (★ 完整讀取後台所需所有設定)
// ==========================================
const useAppData = (currentUser) => {
    const [customers, setCustomers] = useState([]);
    const [deals, setDeals] = useState([]); 
    const [allUsers, setAllUsers] = useState([]); 
    const [systemAlerts, setSystemAlerts] = useState([]); 
    const [broadcastData, setBroadcastData] = useState(null);
    
    // 全域設定檔
    const [companyProjects, setCompanyProjects] = useState({});
    const [projectAds, setProjectAds] = useState({});
    const [announcement, setAnnouncement] = useState({ content: "歡迎使用綠芽團隊智能 App！", active: true });
    const [shiftSettings, setShiftSettings] = useState({ roster: [] });
    const [appSettings, setAppSettings] = useState({ sources: DEFAULT_SOURCES, categories: DEFAULT_CATEGORIES, levels: DEFAULT_LEVELS, scriveners: [], adWalls: [] });

    useEffect(() => {
        if (!currentUser?.companyCode) return;
        const qBase = (path) => query(collection(db, 'artifacts', appId, 'public', 'data', path), where("companyCode", "==", currentUser.companyCode));
        
        const unsubCust = onSnapshot(qBase('customers'), (s) => setCustomers(s.docs.map(d => ({ id: d.id, ...d.data() }))));
        const unsubUsers = onSnapshot(qBase('app_users'), (s) => setAllUsers(s.docs.map(d => ({ id: d.id, ...d.data() }))));
        const unsubDeals = onSnapshot(qBase('deals'), (s) => setDeals(s.docs.map(d => ({ id: d.id, ...d.data() }))));
        const unsubAlerts = onSnapshot(query(collection(db, 'artifacts', appId, 'public', 'system', 'alerts'), where("companyCode", "==", currentUser.companyCode)), (s) => setSystemAlerts(s.docs.map(d => ({ id: d.id, ...d.data() }))));
        
        // ★ 讀取公司全域設定 (案場、廣告、排班、來源)
        const settingsRef = doc(db, 'artifacts', appId, 'public', 'data', 'company_settings', currentUser.companyCode);
        const unsubSettings = onSnapshot(settingsRef, (snap) => {
            if (snap.exists()) {
                const data = snap.data();
                setCompanyProjects(data.projects || {});
                setProjectAds(data.projectAds || {});
                setAnnouncement(data.announcement || { content: "歡迎使用綠芽團隊智能 App！", active: true });
                if (data.shiftSettings) setShiftSettings(data.shiftSettings);
                setAppSettings({
                    sources: data.sources || DEFAULT_SOURCES,
                    categories: data.categories || DEFAULT_CATEGORIES,
                    levels: data.levels || DEFAULT_LEVELS,
                    scriveners: Array.isArray(data.scriveners) ? data.scriveners : [],
                    adWalls: Array.isArray(data.adWalls) ? data.adWalls : []
                });
            }
        });

        // 廣播頻道監聽
        const broadcastRef = doc(db, 'artifacts', appId, 'public', 'system', 'broadcast_data', currentUser.companyCode);
        const unsubBroadcast = onSnapshot(broadcastRef, (snap) => { if (snap.exists()) setBroadcastData(snap.data()); });

        return () => { unsubCust(); unsubUsers(); unsubDeals(); unsubAlerts(); unsubSettings(); unsubBroadcast(); };
    }, [currentUser]);
    
    return { customers, allUsers, deals, systemAlerts, broadcastData, companyProjects, setCompanyProjects, projectAds, setProjectAds, announcement, shiftSettings, setShiftSettings, appSettings, setAppSettings };
};

// ==========================================
// 大腦主程式
// ==========================================
export default function App() {
    const { currentUser, setCurrentUser, loading, login, logout } = useAuth();
    const { 
        customers, allUsers, deals, systemAlerts, broadcastData, 
        companyProjects, setCompanyProjects, projectAds, setProjectAds, 
        announcement, shiftSettings, setShiftSettings, appSettings, setAppSettings 
    } = useAppData(currentUser);

    const [view, setView] = useState('login');
    const [activeTab, setActiveTab] = useState('clients'); 
    const [darkMode, setDarkMode] = useState(false);
    
    // 介面狀態
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCustomer, setSelectedCustomer] = useState(null);
    const [selectedVendor, setSelectedVendor] = useState(null); 
    const [showProfile, setShowProfile] = useState(false); 
    const [editingDeal, setEditingDeal] = useState(null);
    const [showMeetingMinutes, setShowMeetingMinutes] = useState(false);
    
    // 待辦與廣播控制
    const [showNotifications, setShowNotifications] = useState(false);
    const [hasPoppedNotification, setHasPoppedNotification] = useState(false);
    const [incomingBroadcast, setIncomingBroadcast] = useState(null);
    const [myBroadcastStatus, setMyBroadcastStatus] = useState(false);

    // 後台管理狀態
    const [dashTimeFrame, setDashTimeFrame] = useState('month');
    const [dashboardView, setDashboardView] = useState('stats');
    const [statYear, setStatYear] = useState(new Date().getFullYear());
    const [statMonth, setStatMonth] = useState(new Date().getMonth() + 1);
    const [statWeek, setStatWeek] = useState('');

    // 後台管理專用表單狀態
    const [newRegionName, setNewRegionName] = useState('');
    const [newProjectNames, setNewProjectNames] = useState({});
    const [adManageProject, setAdManageProject] = useState(null);
    const [adForm, setAdForm] = useState({ id: '', name: '', startDate: '', endDate: '', cost: '' });
    const [isEditingAd, setIsEditingAd] = useState(false);
    const [tempAnnouncement, setTempAnnouncement] = useState({ content: '', active: true });

    useEffect(() => {
        if (currentUser) { setView('list'); setTempAnnouncement(announcement); }
        else setView('login');
    }, [currentUser, announcement]);

    // 處理廣播信號
    useEffect(() => {
        if (broadcastData && customers.length > 0) {
            if (broadcastData.isActive) {
                setMyBroadcastStatus(broadcastData.presenterId === currentUser?.username);
                const target = customers.find(c => c.id === broadcastData.targetId);
                if (target) setIncomingBroadcast(target);
            } else {
                setIncomingBroadcast(null);
                setMyBroadcastStatus(false);
            }
        }
    }, [broadcastData, customers, currentUser]);

    // --- 共用 Firebase 寫入 ---
    const saveSettingsToFirestore = async (dataToMerge) => {
        if(!currentUser?.companyCode) return; 
        const docRef = doc(db, 'artifacts', appId, 'public', 'data', 'company_settings', currentUser.companyCode);
        try { await updateDoc(docRef, dataToMerge); } catch(e) { await setDoc(docRef, dataToMerge); } 
    };

    const handleDirectUpdate = async (id, data) => {
        try { await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'customers', id), data);
            if (selectedCustomer?.id === id) setSelectedCustomer(prev => ({ ...prev, ...data }));
        } catch (e) {}
    };

    // --- 各項儲存與刪除功能 ---
    const handleSaveCustomer = async (formData) => {
        try {
            if (view === 'add') {
                await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'customers'), { ...formData, companyCode: currentUser.companyCode, owner: currentUser.username, ownerName: currentUser.name, createdAt: new Date().toISOString() });
                Alert.alert("新增成功", "資料建立完成"); setView('list');
            } else {
                const { id, ...updateData } = formData;
                await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'customers', selectedCustomer.id), updateData);
                setSelectedCustomer(prev => ({ ...prev, ...updateData }));
                Alert.alert("更新成功", "資料修改完成"); setView('detail');
            }
        } catch (e) { Alert.alert("錯誤", "儲存失敗"); }
    };

    const handleDeleteCustomer = async () => {
        try { await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'customers', selectedCustomer.id)); setSelectedCustomer(null); setView('list'); Alert.alert("成功", "資料已刪除"); } catch (e) {}
    };

    const handleSaveDeal = async (dealData) => {
        try {
            if (dealData.id) await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'deals', dealData.id), dealData);
            else await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'deals'), { ...dealData, companyCode: currentUser.companyCode });
            setEditingDeal(null); Alert.alert("成功", "成交報告已儲存");
        } catch(e) { Alert.alert("錯誤", "儲存失敗"); }
    };

    // --- 廣播發送 ---
    const handleSendBroadcast = async (target, isActive) => {
        const targetId = typeof target === 'object' ? target?.id : target;
        try {
            await setDoc(doc(db, 'artifacts', appId, 'public', 'system', 'broadcast_data', currentUser.companyCode), { isActive, targetId: targetId || null, presenterId: currentUser.username, timestamp: serverTimestamp() });
        } catch (e) { Alert.alert("錯誤", "廣播訊號發送失敗"); }
    };

    // --- 後台設定功能 ---
    const handleAddRegion = () => {
        if(!newRegionName.trim() || companyProjects[newRegionName]) return;
        const u = { ...companyProjects, [newRegionName]: [] };
        setCompanyProjects(u); saveSettingsToFirestore({ projects: u }); setNewRegionName('');
    };
    const handleAddProject = (r) => {
        const n = newProjectNames[r]; if(!n || companyProjects[r].includes(n)) return;
        const u = { ...companyProjects, [r]: [...(companyProjects[r]||[]), n] };
        setCompanyProjects(u); saveSettingsToFirestore({ projects: u }); setNewProjectNames({...newProjectNames, [r]: ''});
    };
    const handleDeleteRegion = (r) => {
        Alert.alert("確認", "刪除區域?", [{text:"取消"}, {text:"刪除", onPress:()=>{ let u={...companyProjects}; delete u[r]; setCompanyProjects(u); saveSettingsToFirestore({projects: u}); }}]);
    };
    const handleDeleteProject = (r, i) => {
        Alert.alert("確認", "刪除案場?", [{text:"取消"}, {text:"刪除", onPress:()=>{ let u={...companyProjects}; u[r]=u[r].filter(p=>p!==i); setCompanyProjects(u); saveSettingsToFirestore({projects: u}); }}]);
    };
    
    const handleSaveAd = async () => {
        if (!adForm.name.trim()) return Alert.alert("錯誤", "請填寫廣告名稱");
        const currentAds = projectAds[adManageProject] || [];
        const newItem = { ...adForm, id: isEditingAd && adForm.id ? adForm.id : Date.now() };
        const updatedList = isEditingAd ? currentAds.map(a => a.id === newItem.id ? newItem : a) : [newItem, ...currentAds];
        const newProjectAds = { ...projectAds, [adManageProject]: updatedList };
        setProjectAds(newProjectAds); await saveSettingsToFirestore({ projectAds: newProjectAds });
        setAdManageProject(null); Alert.alert("成功", "廣告已儲存");
    };

    const handleAddOption = async (type, val) => {
        const currentList = appSettings[type] || [];
        const newArray = [...currentList, val];
        setAppSettings({ ...appSettings, [type]: newArray });
        await saveSettingsToFirestore({ [type]: newArray });
    };
    const handleDeleteOption = async (type, opt) => {
        const newArray = (appSettings[type] || []).filter(i => (typeof i === 'object' ? i.name !== opt.name && i.address !== opt.address : i !== opt));
        setAppSettings({ ...appSettings, [type]: newArray });
        await saveSettingsToFirestore({ [type]: newArray });
    };

    const handleToggleUser = async (u) => { await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'app_users', u.id), {status: u.status==='suspended'?'active':'suspended'}); };
    const handleDeleteUser = (u) => { Alert.alert("確認", "刪除人員?", [{text:"取消"}, {text:"刪除", onPress:()=> deleteDoc(doc(db,'artifacts',appId,'public','data','app_users',u.id)) }]); };

    // --- 數據統計與提醒計算 ---
    const dashboardStats = useMemo(() => {
        let totalRevenue = 0, newCases = 0, newBuyers = 0; const marketingMap = {};
        const checkDate = (dVal) => {
            if (!dVal) return false; const d = new Date(dVal.seconds ? dVal.seconds * 1000 : dVal);
            return dashTimeFrame === 'month' ? (d.getFullYear() === statYear && (d.getMonth() + 1) === statMonth) : (d.getFullYear() === statYear);
        };
        deals.forEach(d => { if (checkDate(d.dealDate)) totalRevenue += parseFloat(String(d.subtotal || 0).replace(/,/g, '')) || 0; });
        customers.forEach(c => {
            if (checkDate(c.createdAt)) {
                if (['賣方', '出租'].some(cat => c.category?.includes(cat))) newCases++; else newBuyers++;
                const src = c.source || '其他';
                if (!marketingMap[src]) marketingMap[src] = { name: src, newLeads: 0, deals: 0, engagements: 0 };
                marketingMap[src].newLeads++;
                if (c.status === 'closed') marketingMap[src].deals++;
                if (['contacting', 'viewed', 'commissioned', 'offer', 'closed'].includes(c.status)) marketingMap[src].engagements++;
            }
        });
        return { totalRevenue, counts: { cases: newCases, buyers: newBuyers }, marketingStats: marketingMap };
    }, [customers, deals, dashTimeFrame, statYear, statMonth]);

    const agentStats = useMemo(() => {
        const map = {}; allUsers.forEach(u => map[u.name] = { name: u.name, commission: 0 });
        deals.forEach(d => {
            if(Array.isArray(d.devAgents)) d.devAgents.forEach(a => { if(map[a.user]) map[a.user].commission += Number(a.amount||0); });
            if(Array.isArray(d.salesAgents)) d.salesAgents.forEach(a => { if(map[a.user]) map[a.user].commission += Number(a.amount||0); });
        });
        return Object.values(map).sort((a, b) => b.commission - a.commission).filter(a => a.commission > 0);
    }, [deals, allUsers]);

    const groupedExpiringItems = useMemo(() => {
        const today = new Date();
        return { commission: customers.filter(c => c.commissionEndDate && Math.ceil((new Date(c.commissionEndDate) - today) / 86400000) <= 30).map(c => ({ id: c.id, name: c.name || '未命名', desc: '委託到期', days: Math.ceil((new Date(c.commissionEndDate) - today) / 86400000) })) };
    }, [customers]);

    const notifications = useMemo(() => {
        const today = new Date(); const alerts = [];
        customers.forEach(c => {
            if (c.level === 'A' || c.level === 'B' || c.level === 'C') {
                const last = c.lastContact ? new Date(c.lastContact) : new Date(c.createdAt || Date.now());
                const diff = Math.floor((today - last) / 86400000);
                const threshold = c.level === 'A' ? 3 : c.level === 'B' ? 7 : 14;
                if (diff >= threshold) alerts.push({ id: c.id, name: c.name, category: c.category, type: 'contact', level: c.level, days: diff, lastDate: c.lastContact || '無紀錄' });
            }
        });
        return alerts;
    }, [customers]);

    // ★ 一進入列表即彈出提醒
    useEffect(() => {
        if (view === 'list' && notifications.length > 0 && !hasPoppedNotification) {
            setShowNotifications(true); setHasPoppedNotification(true);
        }
    }, [view, notifications, hasPoppedNotification]);

    if (loading) return <View style={styles.centerContainer}><ActivityIndicator size="large" color="#2563eb" /></View>;
    const isAdmin = currentUser?.role === 'admin' || currentUser?.role === 'super_admin';

    return (
        <SafeAreaProvider>
            <StatusBar style={darkMode ? "light" : "dark"} />
            <SafeAreaView style={[styles.container, darkMode ? styles.bgDark : styles.bgLight]}>
                
                {currentUser && view !== 'login' && announcement.active && <Marquee text={announcement.content} darkMode={darkMode} />}
                
                {view === 'login' && <LoginScreen onLogin={async (u, p) => { const s = await login(u, p); if(s) { setView('list'); setHasPoppedNotification(false); } }} darkMode={darkMode} />}

                {view === 'list' && (
                    <View style={{ flex: 1 }}>
                        <View style={{ flex: 1, display: activeTab === 'clients' ? 'flex' : 'none' }}>
                            <ClientsView
                                customers={customers} currentUser={currentUser} darkMode={darkMode} toggleDarkMode={() => setDarkMode(!darkMode)} handleLogout={logout}
                                searchTerm={searchTerm} setSearchTerm={setSearchTerm} setView={setView} onCustomerClick={(c) => { setSelectedCustomer(c); setView('detail'); }}
                                onOpenProfile={() => setShowProfile(true)} onOpenNotifications={() => setShowNotifications(true)} notificationsCount={notifications.length}
                                onBroadcast={(c) => handleSendBroadcast(c, true)} onBatchDelete={() => Alert.alert("批量刪除", "待整合 Firebase")} appSettings={appSettings} isAdmin={isAdmin}
                            />
                            <TouchableOpacity onPress={() => setShowMeetingMinutes(true)} style={styles.fabBtn}><Mic color="white" size={24} /></TouchableOpacity>
                        </View>
                        
                        <View style={{ flex: 1, display: activeTab === 'vendors' ? 'flex' : 'none' }}>
                            <VendorsView customers={customers} darkMode={darkMode} onVendorClick={setSelectedVendor} />
                        </View>

                        <View style={{ flex: 1, display: activeTab === 'dashboard' ? 'flex' : 'none' }}>
                            <DashboardView 
                                customers={customers} isAdmin={isAdmin} isSuperAdmin={currentUser?.role === 'super_admin'} currentUser={currentUser} darkMode={darkMode} toggleDarkMode={() => setDarkMode(!darkMode)} handleLogout={logout}
                                dashTimeFrame={dashTimeFrame} setDashTimeFrame={setDashTimeFrame} dashboardView={dashboardView} setDashboardView={setDashboardView} statYear={statYear} setStatYear={setStatYear} statMonth={statMonth} setStatMonth={setStatMonth}
                                dashboardStats={dashboardStats} groupedExpiringItems={groupedExpiringItems}
                                // ★ 將所有全域設定與更新函式傳入 Dashboard
                                allUsers={allUsers} deals={deals} agentStats={agentStats} adWalls={appSettings.adWalls || []} appSettings={appSettings} shiftSettings={shiftSettings}
                                companyProjects={companyProjects} projectAds={projectAds} newRegionName={newRegionName} setNewRegionName={setNewRegionName} newProjectNames={newProjectNames} setNewProjectNames={setNewProjectNames} tempAnnouncement={tempAnnouncement} setTempAnnouncement={setTempAnnouncement}
                                onAddRegion={handleAddRegion} onDeleteRegion={handleDeleteRegion} onAddProject={handleAddProject} onDeleteProject={handleDeleteProject}
                                onManageAd={(p, a) => { setAdManageProject(p); if(a) { setAdForm(a); setIsEditingAd(true); } else { setAdForm({id:'', name:'', startDate: new Date().toISOString().split('T')[0], endDate:'', cost:'', project: p}); setIsEditingAd(false); } }}
                                triggerDeleteAd={(id) => { Alert.alert("確認", "刪除廣告?", [{text:"取消"}, {text:"刪除", onPress:()=>{ const u=projectAds[adManageProject].filter(x=>x.id!==id); const n={...projectAds, [adManageProject]:u}; setProjectAds(n); saveSettingsToFirestore({projectAds: n}); }}]); }}
                                onAddOption={handleAddOption} onDeleteOption={handleDeleteOption} onSaveDeal={handleSaveDeal} onDeleteDeal={async(id)=>{ await deleteDoc(doc(db,'artifacts',appId,'public','data','deals',id)); }}
                                onSaveShiftSettings={(s) => { setShiftSettings(s); saveSettingsToFirestore({shiftSettings: s}); }}
                                onToggleUser={handleToggleUser} onDeleteUser={handleDeleteUser} onEditUser={() => Alert.alert("提示", "權限修改請至電腦網頁版操作")}
                                onSaveAnnouncement={() => { setAnnouncement(tempAnnouncement); saveSettingsToFirestore({ announcement: tempAnnouncement }); Alert.alert("成功", "跑馬燈公告已更新"); }}
                            />
                        </View>
                    </View>
                )}

                {view === 'detail' && selectedCustomer && (
                    <CustomerDetail 
                        customer={selectedCustomer} allCustomers={customers} currentUser={currentUser} darkMode={darkMode}
                        onBack={() => setView('list')} onEdit={() => setView('edit')} onDelete={handleDeleteCustomer} onUpdateCustomer={handleDirectUpdate}
                        onAddNote={(id,c,t)=>{ /* Note logic */ }} onDeleteNote={()=>{}} onEditNote={()=>{}} onBroadcast={(c) => handleSendBroadcast(c, true)}
                    />
                )}

                {(view === 'add' || view === 'edit') && (
                    <CustomerForm initialData={view === 'edit' ? selectedCustomer : null} currentUser={currentUser} darkMode={darkMode} appSettings={appSettings} companyProjects={companyProjects} allUsers={allUsers} onCancel={() => setView(view === 'edit' ? 'detail' : 'list')} onSubmit={handleSaveCustomer} />
                )}

                {/* --- 彈窗模組 --- */}
                {showProfile && <ProfileModal currentUser={currentUser} darkMode={darkMode} onClose={() => setShowProfile(false)} onSave={async(d)=>{ await updateDoc(doc(db,'artifacts',appId,'public','data','app_users',d.id), d); setCurrentUser(d); setShowProfile(false); }} />}
                {selectedVendor && <VendorDetailModal vendor={selectedVendor} currentUser={currentUser} isAdmin={isAdmin} darkMode={darkMode} onClose={() => setSelectedVendor(null)} onAddNote={()=>{}} onDeleteNote={()=>{}} onEditNote={()=>{}} />}
                {showNotifications && <NotificationModal notifications={notifications} darkMode={darkMode} onClose={() => setShowNotifications(false)} onView={(id) => { setShowNotifications(false); const c = customers.find(x=>x.id===id); if(c){ setSelectedCustomer(c); setView('detail'); } }} onQuickUpdate={(item) => handleDirectUpdate(item.id, { lastContact: new Date().toISOString().split('T')[0] })} />}
                {editingDeal && <DealForm deal={editingDeal} allUsers={allUsers} darkMode={darkMode} onSave={handleSaveDeal} onCancel={() => setEditingDeal(null)} onDelete={(id) => { deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'deals', id)); setEditingDeal(null); }} />}
                {incomingBroadcast && <BroadcastOverlay data={incomingBroadcast} isPresenter={myBroadcastStatus} onClose={(global) => { if(global) handleSendBroadcast(null, false); else setIncomingBroadcast(null); }} />}
                {showMeetingMinutes && <MeetingMinutesModal currentUser={currentUser} allUsers={allUsers} darkMode={darkMode} onClose={() => setShowMeetingMinutes(false)} />}

                {currentUser && view === 'list' && (
                    <BottomNav activeTab={activeTab} setActiveTab={(t) => { if(t==='dashboard'&&notifications.length>0) setShowNotifications(true); setActiveTab(t); }} isAdmin={isAdmin} darkMode={darkMode} systemAlerts={notifications} />
                )}

            </SafeAreaView>
        </SafeAreaProvider>
    );
}

const styles = StyleSheet.create({ container: { flex: 1 }, centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' }, bgLight: { backgroundColor: '#f3f4f6' }, bgDark: { backgroundColor: '#020617' }, fabBtn: { position: 'absolute', bottom: 20, right: 20, backgroundColor: '#4f46e5', width: 60, height: 60, borderRadius: 30, justifyContent: 'center', alignItems: 'center', shadowColor: '#000', shadowOffset: {width: 0, height: 4}, shadowOpacity: 0.3, shadowRadius: 4, elevation: 8, zIndex: 100 } });