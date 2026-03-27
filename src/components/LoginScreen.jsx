import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, Text, View, TextInput, TouchableOpacity, 
  ActivityIndicator, KeyboardAvoidingView, Platform, Alert 
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Briefcase, UserCircle, ShieldCheck } from 'lucide-react-native';

import { APP_NAME, ADMIN_CODE, SUPER_ADMIN_CODE } from '../config/constants';

const LoginScreen = ({ onLogin, onRegister, loading, darkMode }) => {
    const [isRegister, setIsRegister] = useState(false);
    const [form, setForm] = useState({ 
        username: '', password: '', name: '', role: 'user', 
        adminCode: '', companyCode: '', rememberMe: false 
    });
    const [captcha, setCaptcha] = useState("");
    const [captchaInput, setCaptchaInput] = useState("");

    useEffect(() => {
        const loadSavedLogin = async () => {
            try {
                const savedLogin = await AsyncStorage.getItem('crm-login-info');
                if (savedLogin) {
                    const parsed = JSON.parse(savedLogin);
                    setForm(prev => ({ 
                        ...prev, 
                        username: parsed.username, 
                        password: parsed.password, 
                        companyCode: parsed.companyCode, 
                        rememberMe: true 
                    }));
                }
            } catch (e) {
                console.log('無法讀取登入資訊', e);
            }
        };
        loadSavedLogin();
    }, []);

    const generateCaptcha = () => { 
        const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; 
        let result = ""; 
        for(let i=0; i<4; i++) { 
            result += chars.charAt(Math.floor(Math.random() * chars.length)); 
        } 
        setCaptcha(result); 
        setCaptchaInput(""); 
    };

    useEffect(() => { 
        if(isRegister) generateCaptcha(); 
    }, [isRegister]);

    const submit = async () => {
        if (!form.companyCode.trim()) return Alert.alert("錯誤", "請輸入公司統編");
        
        if (isRegister) {
            if (captchaInput.toUpperCase() !== captcha) { 
                Alert.alert("錯誤", "驗證碼錯誤"); 
                generateCaptcha(); 
                return; 
            }
            if (form.role === 'admin' && form.adminCode !== ADMIN_CODE && form.adminCode !== SUPER_ADMIN_CODE) {
                return Alert.alert("錯誤", "註冊碼錯誤");
            }
            onRegister(form.username, form.password, form.name, form.role, form.adminCode, form.companyCode);
        } else {
            if (form.rememberMe) {
                await AsyncStorage.setItem('crm-login-info', JSON.stringify({
                    username: form.username,
                    password: form.password,
                    companyCode: form.companyCode
                }));
            } else {
                await AsyncStorage.removeItem('crm-login-info');
            }
            onLogin(form.username, form.password, form.companyCode, form.rememberMe);
        }
    };

    const isDark = darkMode;
    const themeStyles = {
        containerBg: isDark ? '#020617' : '#f3f4f6', 
        cardBg: isDark ? '#0f172a' : '#ffffff', 
        textColor: isDark ? '#f8fafc' : '#111827', 
        inputBg: isDark ? '#1e293b' : '#f9fafb', 
        inputBorder: isDark ? '#334155' : '#e5e7eb', 
        mutedText: isDark ? '#94a3b8' : '#6b7280', 
    };

    return (
        <SafeAreaView style={[styles.safeArea, { backgroundColor: themeStyles.containerBg }]}>
            <KeyboardAvoidingView 
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.keyboardView}
            >
                <View style={[styles.card, { backgroundColor: themeStyles.cardBg, borderColor: themeStyles.inputBorder }]}>
                    
                    <View style={styles.header}>
                        <View style={styles.logoContainer}>
                            <Briefcase color="white" size={32} />
                        </View>
                        <Text style={[styles.title, { color: themeStyles.textColor }]}>{APP_NAME}</Text>
                    </View>

                    <View style={styles.formContainer}>
                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>公司統編</Text>
                            <TextInput 
                                style={[styles.input, { backgroundColor: themeStyles.inputBg, borderColor: themeStyles.inputBorder, color: themeStyles.textColor }]}
                                value={form.companyCode}
                                onChangeText={(text) => setForm({...form, companyCode: text})}
                                placeholderTextColor={themeStyles.mutedText}
                                keyboardType="numeric"
                            />
                        </View>

                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>帳號</Text>
                            <TextInput 
                                style={[styles.input, { backgroundColor: themeStyles.inputBg, borderColor: themeStyles.inputBorder, color: themeStyles.textColor }]}
                                value={form.username}
                                onChangeText={(text) => setForm({...form, username: text})}
                                autoCapitalize="none"
                            />
                        </View>

                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>密碼</Text>
                            <TextInput 
                                style={[styles.input, { backgroundColor: themeStyles.inputBg, borderColor: themeStyles.inputBorder, color: themeStyles.textColor }]}
                                value={form.password}
                                onChangeText={(text) => setForm({...form, password: text})}
                                secureTextEntry={true} 
                            />
                        </View>

                        {!isRegister && (
                            <TouchableOpacity style={styles.checkboxContainer} onPress={() => setForm({...form, rememberMe: !form.rememberMe})}>
                                <View style={[styles.checkbox, form.rememberMe && styles.checkboxChecked]}>
                                    {form.rememberMe && <Text style={styles.checkmark}>✓</Text>}
                                </View>
                                <Text style={[styles.checkboxLabel, { color: themeStyles.mutedText }]}>記住我</Text>
                            </TouchableOpacity>
                        )}

                        {isRegister && (
                            <>
                                <View style={styles.inputGroup}>
                                    <Text style={styles.label}>姓名</Text>
                                    <TextInput style={[styles.input, { backgroundColor: themeStyles.inputBg, borderColor: themeStyles.inputBorder, color: themeStyles.textColor }]} value={form.name} onChangeText={(text) => setForm({...form, name: text})} />
                                </View>

                                <View style={styles.inputGroup}>
                                    <Text style={styles.label}>角色</Text>
                                    <View style={styles.roleContainer}>
                                        <TouchableOpacity style={[styles.roleButton, form.role === 'user' ? styles.roleActiveUser : { backgroundColor: themeStyles.inputBg, borderColor: themeStyles.inputBorder }]} onPress={() => setForm({...form, role: 'user'})}>
                                            <UserCircle color={form.role === 'user' ? "white" : themeStyles.mutedText} size={18} />
                                            <Text style={[styles.roleText, { color: form.role === 'user' ? 'white' : themeStyles.mutedText }]}>業務</Text>
                                        </TouchableOpacity>
                                        <TouchableOpacity style={[styles.roleButton, form.role === 'admin' ? styles.roleActiveAdmin : { backgroundColor: themeStyles.inputBg, borderColor: themeStyles.inputBorder }]} onPress={() => setForm({...form, role: 'admin'})}>
                                            <ShieldCheck color={form.role === 'admin' ? "white" : themeStyles.mutedText} size={18} />
                                            <Text style={[styles.roleText, { color: form.role === 'admin' ? 'white' : themeStyles.mutedText }]}>行政/管理</Text>
                                        </TouchableOpacity>
                                    </View>
                                </View>

                                <View style={styles.captchaContainer}>
                                    <View style={styles.captchaBox}>
                                        <Text style={styles.captchaText}>{captcha}</Text>
                                    </View>
                                    <TextInput style={[styles.input, styles.captchaInput, { backgroundColor: themeStyles.inputBg, borderColor: themeStyles.inputBorder, color: themeStyles.textColor }]} value={captchaInput} onChangeText={setCaptchaInput} placeholder="輸入左方驗證碼" placeholderTextColor={themeStyles.mutedText} autoCapitalize="none" />
                                </View>

                                {form.role === 'admin' && (
                                    <View style={styles.inputGroup}>
                                        <Text style={[styles.label, { color: '#a855f7' }]}>註冊碼</Text>
                                        <TextInput style={[styles.input, { backgroundColor: themeStyles.inputBg, borderColor: '#e9d5ff', borderWidth: 2, color: themeStyles.textColor }]} value={form.adminCode} onChangeText={(text) => setForm({...form, adminCode: text})} secureTextEntry={true} />
                                    </View>
                                )}
                            </>
                        )}

                        <TouchableOpacity style={styles.submitButton} onPress={submit} disabled={loading}>
                            {loading ? <ActivityIndicator color="white" /> : <Text style={styles.submitButtonText}>{isRegister ? '註冊' : '登入'}</Text>}
                        </TouchableOpacity>
                    </View>

                    <TouchableOpacity style={styles.switchButton} onPress={() => setIsRegister(!isRegister)}>
                        <Text style={styles.switchButtonText}>{isRegister ? '已有帳號？登入' : '註冊帳號'}</Text>
                    </TouchableOpacity>

                </View>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    safeArea: { flex: 1 },
    keyboardView: { flex: 1, justifyContent: 'center', padding: 16 },
    card: { borderRadius: 24, padding: 24, borderWidth: 1, shadowColor: "#000", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 12, elevation: 5 },
    header: { alignItems: 'center', marginBottom: 32 },
    logoContainer: { width: 64, height: 64, borderRadius: 32, backgroundColor: '#2563eb', justifyContent: 'center', alignItems: 'center', marginBottom: 16, shadowColor: '#2563eb', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 5 },
    title: { fontSize: 24, fontWeight: '900' },
    formContainer: { gap: 16 },
    inputGroup: { marginBottom: 16 },
    label: { fontSize: 12, fontWeight: 'bold', textTransform: 'uppercase', color: '#9ca3af', marginBottom: 8, marginLeft: 4 },
    input: { width: '100%', paddingHorizontal: 16, paddingVertical: 12, borderRadius: 12, borderWidth: 1, fontSize: 16 },
    checkboxContainer: { flexDirection: 'row', alignItems: 'center', marginLeft: 4, marginBottom: 16 },
    checkbox: { width: 20, height: 20, borderRadius: 6, borderWidth: 1, borderColor: '#d1d5db', justifyContent: 'center', alignItems: 'center' },
    checkboxChecked: { backgroundColor: '#2563eb', borderColor: '#2563eb' },
    checkmark: { color: 'white', fontSize: 12, fontWeight: 'bold' },
    checkboxLabel: { marginLeft: 8, fontSize: 14 },
    roleContainer: { flexDirection: 'row', gap: 12 },
    roleButton: { flex: 1, flexDirection: 'row', padding: 12, borderRadius: 12, borderWidth: 1, justifyContent: 'center', alignItems: 'center', gap: 8 },
    roleActiveUser: { backgroundColor: '#2563eb', borderColor: '#2563eb' },
    roleActiveAdmin: { backgroundColor: '#9333ea', borderColor: '#9333ea' },
    roleText: { fontSize: 14, fontWeight: 'bold' },
    captchaContainer: { flexDirection: 'row', gap: 8, alignItems: 'center', marginBottom: 16 },
    captchaBox: { backgroundColor: '#e5e7eb', paddingHorizontal: 16, paddingVertical: 12, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
    captchaText: { fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace', fontSize: 18, letterSpacing: 4, textDecorationLine: 'line-through', color: '#111827' },
    captchaInput: { flex: 1 },
    submitButton: { width: '100%', paddingVertical: 16, borderRadius: 12, backgroundColor: '#2563eb', alignItems: 'center', marginTop: 8 },
    submitButtonText: { color: 'white', fontSize: 16, fontWeight: 'bold' },
    switchButton: { marginTop: 24, alignItems: 'center' },
    switchButtonText: { fontSize: 14, color: '#6b7280' }
});

export default LoginScreen;