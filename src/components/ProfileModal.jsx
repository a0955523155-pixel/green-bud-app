import React, { useState } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, Modal } from 'react-native';
import { UserCircle, X, Save } from 'lucide-react-native';

const ProfileModal = ({ currentUser, onClose, onSave, darkMode }) => {
    const [profileData, setProfileData] = useState(currentUser || {});

    const theme = {
        cardBg: darkMode ? '#0f172a' : '#ffffff',
        textMain: darkMode ? '#f8fafc' : '#0f172a',
        textSub: darkMode ? '#94a3b8' : '#64748b',
        border: darkMode ? '#1e293b' : '#e2e8f0',
        inputBg: darkMode ? '#1e293b' : '#f8fafc',
    };

    return (
        <Modal visible={true} transparent animationType="fade" onRequestClose={onClose}>
            <View style={styles.overlay}>
                <View style={[styles.card, { backgroundColor: theme.cardBg }]}>
                    <View style={[styles.header, { borderBottomColor: theme.border }]}>
                        <Text style={[styles.title, { color: theme.textMain }]}>個人資料設定</Text>
                        <TouchableOpacity onPress={onClose} style={{ padding: 4 }}>
                            <X color={theme.textSub} size={24}/>
                        </TouchableOpacity>
                    </View>

                    <View style={styles.content}>
                        <View style={styles.avatarSection}>
                            <View style={[styles.avatarCircle, { backgroundColor: theme.inputBg }]}>
                                <UserCircle color="#2563eb" size={60} />
                            </View>
                        </View>

                        <View style={styles.field}>
                            <Text style={styles.label}>姓名 (不可修改)</Text>
                            <TextInput 
                                value={profileData.name} 
                                editable={false} 
                                style={[styles.input, { backgroundColor: theme.inputBg, color: theme.textSub, borderWidth: 0 }]} 
                            />
                        </View>

                        <View style={styles.field}>
                            <Text style={styles.label}>聯絡電話 (顯示於傳單)</Text>
                            <TextInput 
                                value={profileData.phone} 
                                onChangeText={(t) => setProfileData({...profileData, phone: t})}
                                placeholder="09xx-xxx-xxx"
                                placeholderTextColor={theme.textSub}
                                style={[styles.input, { backgroundColor: theme.inputBg, color: theme.textMain, borderColor: theme.border }]}
                                keyboardType="phone-pad"
                            />
                        </View>

                        <View style={styles.field}>
                            <Text style={styles.label}>LINE ID</Text>
                            <TextInput 
                                value={profileData.lineId} 
                                onChangeText={(t) => setProfileData({...profileData, lineId: t})}
                                placeholder="輸入 LINE ID"
                                placeholderTextColor={theme.textSub}
                                style={[styles.input, { backgroundColor: theme.inputBg, color: theme.textMain, borderColor: theme.border }]}
                            />
                        </View>
                    </View>

                    <TouchableOpacity onPress={() => onSave(profileData)} style={styles.saveBtn}>
                        <Save color="white" size={20} />
                        <Text style={styles.saveBtnText}>儲存變更</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', padding: 20 },
    card: { borderRadius: 24, paddingBottom: 24, overflow: 'hidden' },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, borderBottomWidth: 1 },
    title: { fontSize: 18, fontWeight: 'bold' },
    content: { padding: 20 },
    avatarSection: { alignItems: 'center', marginBottom: 20 },
    avatarCircle: { width: 100, height: 100, borderRadius: 50, justifyContent: 'center', alignItems: 'center' },
    field: { marginBottom: 16 },
    label: { fontSize: 12, fontWeight: 'bold', color: '#64748b', marginBottom: 8 },
    input: { height: 48, borderRadius: 12, paddingHorizontal: 16, borderWidth: 1, fontSize: 15 },
    saveBtn: { backgroundColor: '#2563eb', marginHorizontal: 20, height: 54, borderRadius: 16, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8 },
    saveBtnText: { color: 'white', fontSize: 16, fontWeight: 'bold' }
});

export default ProfileModal;