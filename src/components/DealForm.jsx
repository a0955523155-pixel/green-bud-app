import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, ScrollView, Modal, Alert, KeyboardAvoidingView, Platform, SafeAreaView } from 'react-native';
import { X, Save, Printer, Trash2, Calculator, Plus } from 'lucide-react-native';

const DealForm = ({ deal, onSave, onCancel, onDelete, allUsers = [], scrivenerOptions = [], darkMode }) => {
    const [formData, setFormData] = useState(deal || {
        commissionNo: '', caseNo: '', caseName: '', address: '', dealDate: '', signDate: '', totalPrice: '', unitPrice: '',
        store: '', storeCode: '', landPing: '', buildPing: '', sellerName: '', sellerPhone: '', sellerAddress: '', buyerName: '', buyerPhone: '', buyerAddress: '',
        serviceFeeSeller: '', serviceFeeBuyer: '', serviceFeeRenter: '', serviceFeeLandlord: '', deduction: '', subtotal: '', deposit: '',
        selectedScrivener: '', scrivenerType: [], scrivenerName: '', scrivenerPhone: '', scrivenerSignTime: '', scrivenerAddress: '', scrivenerNotes: '',
        devAgents: [{ user: '', percent: '100', amount: 0 }], salesAgents: [{ user: '', percent: '100', amount: 0 }],
    });
    const [total, setTotal] = useState(0);
    const [pools, setPools] = useState({ company: 0, bonus: 0, dev: 0, sales: 0 });

    const theme = {
        bg: darkMode ? '#020617' : '#f8fafc',
        cardBg: darkMode ? '#0f172a' : '#ffffff',
        textMain: darkMode ? '#f8fafc' : '#0f172a',
        textSub: darkMode ? '#94a3b8' : '#64748b',
        border: darkMode ? '#1e293b' : '#e2e8f0',
        inputBg: darkMode ? '#1e293b' : '#f8fafc',
    };

    useEffect(() => {
        const sum = (Number(formData.serviceFeeSeller) || 0) + (Number(formData.serviceFeeBuyer) || 0) + (Number(formData.serviceFeeRenter) || 0) + (Number(formData.serviceFeeLandlord) || 0);
        const sub = sum - (Number(formData.deduction) || 0);
        setTotal(sub);
        setFormData(prev => ({ ...prev, subtotal: sub }));
    }, [formData.serviceFeeSeller, formData.serviceFeeBuyer, formData.serviceFeeRenter, formData.serviceFeeLandlord, formData.deduction]);

    useEffect(() => {
        if (total > 0) {
            const companyTake = Math.round(total * 0.53);
            const bonusPool = total - companyTake;
            const devPool = Math.round(bonusPool * 0.55);
            const salesPool = Math.round(bonusPool * 0.45);
            setPools({ company: companyTake, bonus: bonusPool, dev: devPool, sales: salesPool });
            const updatedDev = formData.devAgents.map(agent => ({ ...agent, amount: Math.round(devPool * (Number(agent.percent) / 100)) }));
            const updatedSales = formData.salesAgents.map(agent => ({ ...agent, amount: Math.round(salesPool * (Number(agent.percent) / 100)) }));
            const isDiff = JSON.stringify(updatedDev) !== JSON.stringify(formData.devAgents) || JSON.stringify(updatedSales) !== JSON.stringify(formData.salesAgents);
            if (isDiff) setFormData(prev => ({ ...prev, devAgents: updatedDev, salesAgents: updatedSales }));
        }
    }, [total, formData.devAgents, formData.salesAgents]);

    const handleChange = (field, val) => setFormData(prev => ({ ...prev, [field]: val }));
    const handleAgentChange = (type, index, field, value) => { const listName = type === 'dev' ? 'devAgents' : 'salesAgents'; const list = [...formData[listName]]; list[index][field] = value; setFormData({ ...formData, [listName]: list }); };
    const addAgent = (type) => { const listName = type === 'dev' ? 'devAgents' : 'salesAgents'; setFormData({ ...formData, [listName]: [...formData[listName], { user: '', percent: '0', amount: 0 }] }); };
    const removeAgent = (type, index) => { const listName = type === 'dev' ? 'devAgents' : 'salesAgents'; const list = [...formData[listName]]; if (list.length > 1) { list.splice(index, 1); setFormData({ ...formData, [listName]: list }); } };

    const handlePrint = () => Alert.alert("列印功能", "手機版暫不支援直接列印，後續將整合 expo-print 套件匯出 PDF！");

    const InputRow = ({ label, field, keyboardType="default" }) => (
        <View style={styles.inputRow}>
            <Text style={[styles.label, { color: theme.textSub }]}>{label}</Text>
            <TextInput style={[styles.input, { backgroundColor: theme.inputBg, borderColor: theme.border, color: theme.textMain }]} value={String(formData[field] || '')} onChangeText={(v) => handleChange(field, v)} keyboardType={keyboardType} />
        </View>
    );

    return (
        <Modal visible={true} transparent animationType="slide" onRequestClose={onCancel}>
            <SafeAreaView style={{ flex: 1, backgroundColor: theme.bg }}>
                <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
                    <View style={[styles.header, { backgroundColor: theme.cardBg, borderBottomColor: theme.border }]}>
                        <Text style={[styles.headerTitle, { color: theme.textMain }]}><Save color="#2563eb" size={24} /> 成交報告單</Text>
                        <View style={styles.headerRight}>
                            <TouchableOpacity onPress={handlePrint} style={[styles.iconBtn, { backgroundColor: '#f3e8ff' }]}><Printer color="#9333ea" size={20}/></TouchableOpacity>
                            <TouchableOpacity onPress={() => onSave(formData)} style={[styles.iconBtn, { backgroundColor: '#dbeafe' }]}><Save color="#2563eb" size={20}/></TouchableOpacity>
                            <TouchableOpacity onPress={onCancel} style={[styles.iconBtn, { backgroundColor: '#f1f5f9' }]}><X color="#64748b" size={20}/></TouchableOpacity>
                        </View>
                    </View>

                    <ScrollView style={styles.content} contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
                        {/* 1. 基本資料 */}
                        <View style={[styles.section, { backgroundColor: theme.cardBg, borderColor: theme.border }]}>
                            <Text style={styles.sectionTitle}>1. 案件基本資料</Text>
                            <InputRow label="案件名稱" field="caseName" />
                            <View style={styles.row}><View style={styles.half}><InputRow label="成交總價" field="totalPrice" keyboardType="numeric"/></View><View style={styles.half}><InputRow label="成交日期" field="dealDate"/></View></View>
                            <InputRow label="地址" field="address" />
                        </View>

                        {/* 2. 買賣雙方 */}
                        <View style={[styles.section, { backgroundColor: theme.cardBg, borderColor: theme.border }]}>
                            <Text style={styles.sectionTitle}>2. 買賣雙方</Text>
                            <Text style={styles.subTitle}>賣方 (出租方)</Text>
                            <View style={styles.row}><View style={styles.half}><InputRow label="姓名" field="sellerName"/></View><View style={styles.half}><InputRow label="電話" field="sellerPhone" keyboardType="phone-pad"/></View></View>
                            <Text style={[styles.subTitle, { marginTop: 10 }]}>買方 (承租方)</Text>
                            <View style={styles.row}><View style={styles.half}><InputRow label="姓名" field="buyerName"/></View><View style={styles.half}><InputRow label="電話" field="buyerPhone" keyboardType="phone-pad"/></View></View>
                        </View>

                        {/* 3. 佣收計算 */}
                        <View style={[styles.section, { backgroundColor: theme.cardBg, borderColor: theme.border }]}>
                            <Text style={styles.sectionTitle}>3. 佣收計算</Text>
                            <View style={styles.row}><View style={styles.half}><InputRow label="賣方服務費" field="serviceFeeSeller" keyboardType="numeric"/></View><View style={styles.half}><InputRow label="買方服務費" field="serviceFeeBuyer" keyboardType="numeric"/></View></View>
                            <View style={styles.row}><View style={styles.half}><InputRow label="減項 (介紹費)" field="deduction" keyboardType="numeric"/></View><View style={styles.half}><View style={styles.inputRow}><Text style={[styles.label, { color: '#2563eb' }]}>實收小計</Text><Text style={styles.totalText}>{total.toLocaleString()}</Text></View></View></View>
                        </View>

                        {/* 4. 業績分配 */}
                        <View style={[styles.section, { backgroundColor: theme.cardBg, borderColor: theme.border }]}>
                            <Text style={styles.sectionTitle}>4. 業績分配 (系統自動計算)</Text>
                            
                            <View style={[styles.poolBox, { backgroundColor: '#f0fdf4' }]}>
                                <View style={styles.poolHeader}><Text style={[styles.poolTitle, { color: '#16a34a' }]}>開發部門 ({pools.dev.toLocaleString()})</Text><TouchableOpacity onPress={() => addAgent('dev')} style={styles.addAgentBtn}><Plus size={14} color="white"/><Text style={styles.addAgentText}>新增</Text></TouchableOpacity></View>
                                {formData.devAgents.map((agent, idx) => (
                                    <View key={idx} style={styles.agentRow}>
                                        <TextInput style={[styles.agentInput, { flex: 2 }]} value={agent.user} onChangeText={v => handleAgentChange('dev', idx, 'user', v)} placeholder="人員" />
                                        <TextInput style={[styles.agentInput, { flex: 1, textAlign: 'center' }]} value={String(agent.percent)} onChangeText={v => handleAgentChange('dev', idx, 'percent', v)} placeholder="%" keyboardType="numeric" />
                                        <Text style={styles.agentAmount}>{agent.amount.toLocaleString()}</Text>
                                        <TouchableOpacity onPress={() => removeAgent('dev', idx)} style={styles.delBtn}><Trash2 color="#ef4444" size={16}/></TouchableOpacity>
                                    </View>
                                ))}
                            </View>

                            <View style={[styles.poolBox, { backgroundColor: '#eff6ff' }]}>
                                <View style={styles.poolHeader}><Text style={[styles.poolTitle, { color: '#2563eb' }]}>行銷部門 ({pools.sales.toLocaleString()})</Text><TouchableOpacity onPress={() => addAgent('sales')} style={[styles.addAgentBtn, { backgroundColor: '#2563eb' }]}><Plus size={14} color="white"/><Text style={styles.addAgentText}>新增</Text></TouchableOpacity></View>
                                {formData.salesAgents.map((agent, idx) => (
                                    <View key={idx} style={styles.agentRow}>
                                        <TextInput style={[styles.agentInput, { flex: 2 }]} value={agent.user} onChangeText={v => handleAgentChange('sales', idx, 'user', v)} placeholder="人員" />
                                        <TextInput style={[styles.agentInput, { flex: 1, textAlign: 'center' }]} value={String(agent.percent)} onChangeText={v => handleAgentChange('sales', idx, 'percent', v)} placeholder="%" keyboardType="numeric" />
                                        <Text style={styles.agentAmount}>{agent.amount.toLocaleString()}</Text>
                                        <TouchableOpacity onPress={() => removeAgent('sales', idx)} style={styles.delBtn}><Trash2 color="#ef4444" size={16}/></TouchableOpacity>
                                    </View>
                                ))}
                            </View>
                        </View>
                    </ScrollView>
                </KeyboardAvoidingView>
            </SafeAreaView>
        </Modal>
    );
};

const styles = StyleSheet.create({
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, borderBottomWidth: 1 },
    headerTitle: { fontSize: 20, fontWeight: 'bold', flex: 1 },
    headerRight: { flexDirection: 'row', gap: 8 },
    iconBtn: { padding: 8, borderRadius: 10 },
    content: { flex: 1 },
    section: { padding: 16, borderRadius: 16, borderWidth: 1, marginBottom: 16 },
    sectionTitle: { fontSize: 16, fontWeight: 'bold', marginBottom: 12, color: '#334155' },
    subTitle: { fontSize: 14, fontWeight: 'bold', color: '#94a3b8', marginBottom: 8 },
    row: { flexDirection: 'row', gap: 12 },
    half: { flex: 1 },
    inputRow: { marginBottom: 12 },
    label: { fontSize: 12, fontWeight: 'bold', marginBottom: 4 },
    input: { height: 44, borderWidth: 1, borderRadius: 8, paddingHorizontal: 12, fontSize: 14 },
    totalText: { fontSize: 24, fontWeight: '900', color: '#2563eb' },
    poolBox: { padding: 12, borderRadius: 12, marginBottom: 12 },
    poolHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
    poolTitle: { fontWeight: 'bold', fontSize: 14 },
    addAgentBtn: { backgroundColor: '#16a34a', flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, gap: 4 },
    addAgentText: { color: 'white', fontSize: 12, fontWeight: 'bold' },
    agentRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
    agentInput: { height: 40, backgroundColor: 'white', borderWidth: 1, borderColor: '#cbd5e1', borderRadius: 6, paddingHorizontal: 8 },
    agentAmount: { width: 70, textAlign: 'right', fontWeight: 'bold', color: '#475569' },
    delBtn: { padding: 4 }
});

export default DealForm;