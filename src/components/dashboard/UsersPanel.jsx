import React from 'react';
import { StyleSheet, Text, View, TouchableOpacity, ScrollView, Image } from 'react-native';
import { UserPlus, User, Edit, Trash2, ToggleLeft, ToggleRight } from 'lucide-react-native';

const UsersPanel = ({ users = [], isSuperAdmin, onToggleUser, onDeleteUser, onEditUser, darkMode }) => {
    if (!isSuperAdmin) return <View style={styles.center}><Text style={{ color: '#ef4444' }}>權限不足，僅經營者可訪問</Text></View>;

    const theme = { bg: darkMode ? '#0f172a' : '#ffffff', textMain: darkMode ? '#ffffff' : '#1f2937', textSub: darkMode ? '#94a3b8' : '#6b7280', border: darkMode ? '#1e293b' : '#f3f4f6' };

    return (
        <View style={styles.container}>
            <View style={[styles.headerBox, { backgroundColor: theme.bg, borderColor: theme.border }]}>
                <View style={styles.headerRow}>
                    <Text style={[styles.title, { color: theme.textMain }]}>人員與權限管理 ({users.length})</Text>
                    <TouchableOpacity onPress={() => onEditUser(null)} style={styles.addBtn}>
                        <UserPlus color="white" size={16} /><Text style={styles.addBtnText}>新增</Text>
                    </TouchableOpacity>
                </View>
                
                <ScrollView style={styles.list}>
                    {users.map(user => (
                        <View key={user.id} style={[styles.userCard, user.status === 'suspended' ? styles.suspendedCard : { backgroundColor: darkMode ? '#1e293b' : '#f8fafc', borderColor: theme.border }]}>
                            <View style={styles.userInfo}>
                                <View style={styles.avatarBox}>
                                    {user.photoUrl ? <Image source={{ uri: user.photoUrl }} style={styles.avatar}/> : <User color="#9ca3af" size={24}/>}
                                </View>
                                <View>
                                    <View style={styles.nameRow}>
                                        <Text style={[styles.name, { color: theme.textMain }]}>{user.name}</Text>
                                        <View style={[styles.roleBadge, user.role === 'admin' ? styles.roleAdmin : styles.roleUser]}>
                                            <Text style={[styles.roleText, user.role === 'admin' ? {color: '#7e22ce'} : {color: '#4b5563'}]}>{user.role}</Text>
                                        </View>
                                    </View>
                                    <Text style={styles.username}>@{user.username}</Text>
                                </View>
                            </View>
                            <View style={styles.actions}>
                                <TouchableOpacity onPress={() => onEditUser(user)} style={styles.actionBtn}><Edit color="#3b82f6" size={18}/></TouchableOpacity>
                                <TouchableOpacity onPress={() => onToggleUser(user)} style={styles.actionBtn}>{user.status === 'suspended' ? <ToggleLeft color="#ef4444" size={22}/> : <ToggleRight color="#22c55e" size={22}/>}</TouchableOpacity>
                                <TouchableOpacity onPress={() => onDeleteUser(user)} style={styles.actionBtn}><Trash2 color="#ef4444" size={18}/></TouchableOpacity>
                            </View>
                        </View>
                    ))}
                </ScrollView>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
    container: { flex: 1 },
    headerBox: { padding: 16, borderRadius: 20, borderWidth: 1, flex: 1 },
    headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
    title: { fontSize: 16, fontWeight: 'bold' },
    addBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#16a34a', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 },
    addBtnText: { color: 'white', fontWeight: 'bold', fontSize: 12 },
    list: { flex: 1 },
    userCard: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 12, borderRadius: 12, borderWidth: 1, marginBottom: 8 },
    suspendedCard: { backgroundColor: '#fef2f2', borderColor: '#fecaca' },
    userInfo: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    avatarBox: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#e5e7eb', justifyContent: 'center', alignItems: 'center', overflow: 'hidden' },
    avatar: { w: '100%', height: '100%' },
    nameRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 2 },
    name: { fontSize: 15, fontWeight: 'bold' },
    roleBadge: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6 },
    roleAdmin: { backgroundColor: '#f3e8ff' }, roleUser: { backgroundColor: '#e5e7eb' },
    roleText: { fontSize: 10, fontWeight: 'bold' },
    username: { fontSize: 12, color: '#6b7280', fontFamily: 'monospace' },
    actions: { flexDirection: 'row', gap: 8 },
    actionBtn: { padding: 6, backgroundColor: 'rgba(0,0,0,0.05)', borderRadius: 8 }
});

export default UsersPanel;