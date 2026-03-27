import React, { useState, useEffect } from 'react';
import { 
    StyleSheet, Text, View, TextInput, TouchableOpacity, ScrollView, 
    Modal, Alert, KeyboardAvoidingView, Platform, SafeAreaView
} from 'react-native';
import { 
    X, Save, MapPin, Image as ImageIcon, Users, FolderOpen, 
    CreditCard, Plus, Trash2, Warehouse, Building, Briefcase, 
    Tag, Map, Navigation, Layout, Sparkles
} from 'lucide-react-native';
import { DEFAULT_SOURCES, DEFAULT_CATEGORIES, DEFAULT_LEVELS } from '../config/constants';

// --- 1. 常數定義 ---
const INDUSTRY_GROUPS = [
    { label: "S大類 - 其他服務業", options: ["汽車維修及美容業", "機車維修業", "個人及家庭用品維修", "洗衣業", "美髮及美容美體業", "殯葬服務業"] },
    { label: "F/H類 - 營建與居住", options: ["營建工程業", "房屋修繕/裝潢設計", "機電/電信/電路", "水電/消防/空調", "清潔/環保/廢棄物", "搬家/運輸/倉儲", "保全/樓管服務"] },
    { label: "A/C類 - 農林漁牧製造", options: ["農林漁牧業", "食品及飼料製造業", "金屬/機械製造業", "電子/電力設備製造", "印刷/資料儲存媒體"] },
    { label: "G類 - 批發零售", options: ["農畜水產品批發", "食品什貨批發", "建材/五金批發", "汽機車零配件零售", "綜合零售 (超商/賣場)", "無店面零售 (網拍)"] },
    { label: "專業服務", options: ["金融/保險/代書", "不動產服務業", "法律/會計/顧問", "廣告/設計/行銷", "資訊/軟體/通訊", "醫療/保健/生技", "住宿/餐飲業", "教育/補習/培訓"] }
];
const REGIONS_DATA = {
    "高雄市": ["楠梓區", "左營區", "鼓山區", "三民區", "苓雅區", "新興區", "前金區", "鹽埕區", "前鎮區", "旗津區", "小港區", "鳳山區", "大寮區", "鳥松區", "林園區", "仁武區", "大樹區", "大社區", "岡山區", "路竹區", "橋頭區", "梓官區", "彌陀區", "永安區", "燕巢區", "田寮區", "阿蓮區", "茄萣區", "湖內區", "旗山區", "美濃區", "六龜區", "甲仙區", "杉林區", "內門區", "茂林區", "桃源區", "那瑪夏區"],
    "屏東縣": ["屏東市", "潮州鎮", "東港鎮", "恆春鎮", "萬丹鄉", "長治鄉", "麟洛鄉", "九如鄉", "里港鄉", "鹽埔鄉", "高樹鄉", "萬巒鄉", "內埔鄉", "竹田鄉", "新埤鄉", "枋寮鄉", "新園鄉", "崁頂鄉", "林邊鄉", "南州鄉", "佳冬鄉", "琉球鄉", "車城鄉", "滿州鄉", "枋山鄉", "三地門鄉", "霧台鄉", "瑪家鄉", "泰武鄉", "來義鄉", "春日鄉", "獅子鄉", "牡丹鄉"]
};
const PROPERTY_TYPES = ["一般住宅", "透天", "大樓/華廈", "工業地", "農地", "建地", "廠房", "商辦", "店面", "其他"];
const caseSources = ["網路", "自行開發", "介紹", "同業", "其他"];
const caseStatuses = [ { val: "new", label: "新案件" }, { val: "contacting", label: "洽談中" }, { val: "viewed", label: "已帶看" }, { val: "commissioned", label: "已收委託" }, { val: "closed", label: "已成交" }, { val: "lost", label: "已無效" } ];

// --- 主元件 ---
const CustomerForm = ({ onSubmit, onCancel, initialData, appSettings, companyProjects, allUsers = [], currentUser, darkMode }) => {
    const [formData, setFormData] = useState({
        name: '', phone: '', category: '買方', status: 'new', level: 'C', source: '網路廣告',
        project: [], subAgent: '', assignedAgent: '', 
        industry: '', vendorCity: '高雄市', vendorDistrict: '', serviceItems: '', 
        road: '', houseNumber: '', landSection: '', landNumber: '',
        photoUrl: '', imgCadastral: '', imgRoute: '', imgLocation: '', imgPlan: '',
        minPing: '', maxPing: '', targetPropertyType: '', 
        caseName: '', assignedRegion: '', reqRegion: '', 
        propertyType: '', totalPrice: '', unitPrice: '', 
        landPing: '', buildPing: '', rightsScope: '', effectivePing: '', 
        floor: '', totalFloor: '', completeDate: '', houseAge: '', 
        schoolDist: '', nearby: '', remarks: '',
        caseDate: new Date().toISOString().split('T')[0],
        createdAt: new Date().toISOString().split('T')[0]
    });

    const [selectedIndustries, setSelectedIndustries] = useState([]);
    const [industryInput, setIndustryInput] = useState(''); 
    const [showRegionModal, setShowRegionModal] = useState(false); 
    const [showProjectModal, setShowProjectModal] = useState(false); 

    // 共用下拉選單 Modal 控制
    const [pickerState, setPickerConfig] = useState({ visible: false, title: '', options: [], field: '' });

    const isCaseMode = ['賣方', '出租', '出租方'].includes(formData.category);
    const isRental = formData.category.includes('出租');
    const projectRegions = Object.keys(companyProjects || {});

    const theme = {
        bg: darkMode ? '#020617' : '#f8fafc',
        cardBg: darkMode ? '#0f172a' : '#ffffff',
        textMain: darkMode ? '#f8fafc' : '#0f172a',
        textSub: darkMode ? '#94a3b8' : '#64748b',
        border: darkMode ? '#1e293b' : '#e2e8f0',
        inputBg: darkMode ? '#1e293b' : '#f8fafc',
    };

    // 載入初始資料
    useEffect(() => {
        if (initialData) {
            let loadedProjects = [];
            if (initialData.project) {
                if (Array.isArray(initialData.project)) loadedProjects = initialData.project;
                else if (typeof initialData.project === 'string') loadedProjects = initialData.project.split(',').map(p => p.trim()).filter(Boolean);
            }
            if (initialData.industry) setSelectedIndustries(initialData.industry.split(',').filter(s => s.trim()));
            setFormData({ ...initialData, project: loadedProjects, vendorCity: initialData.vendorCity || '高雄市' });
        }
    }, [initialData]);

    useEffect(() => { setFormData(prev => ({ ...prev, industry: selectedIndustries.join(',') })); }, [selectedIndustries]);
    
    // 自動計算坪數單價邏輯
    useEffect(() => { setFormData(prev => { let eff = prev.landPing; if (prev.landPing && prev.rightsScope) { try { let r = 1; if (prev.rightsScope.includes('/')) { const [n, d] = prev.rightsScope.split('/'); r = Number(n)/Number(d); } else { r = Number(prev.rightsScope); } if (!isNaN(r)) eff = (Number(prev.landPing) * r).toFixed(2); } catch (e) {} } return { ...prev, effectivePing: eff }; }); }, [formData.landPing, formData.rightsScope]);

    const handlePriceCalc = (field, val) => {
        setFormData(prev => {
            const next = { ...prev, [field]: val };
            const total = parseFloat(field === 'totalPrice' ? val : next.totalPrice);
            const ping = parseFloat(next.effectivePing) || parseFloat(next.landPing) || parseFloat(next.buildPing);
            if (field === 'totalPrice' || field === 'landPing' || field === 'buildPing') {
                if (!isNaN(total) && !isNaN(ping) && ping > 0) next.unitPrice = (total / ping).toFixed(1).replace(/\.0$/, '');
                else if (next.totalPrice === '') next.unitPrice = '';
            } else if (field === 'unitPrice') {
                const unit = parseFloat(val);
                if (!isNaN(unit) && !isNaN(ping) && ping > 0) next.totalPrice = (unit * ping).toFixed(0);
                else if (val === '') next.totalPrice = '';
            }
            return next;
        });
    };

    const handleChange = (field, value) => {
        setFormData(prev => {
            const newData = { ...prev, [field]: value };
            if (field === 'category') {
                const isNowCase = ['賣方', '出租', '出租方'].includes(value);
                const wasCase = ['賣方', '出租', '出租方'].includes(prev.category);
                if (isNowCase !== wasCase) newData.status = 'new';
            }
            return newData;
        });
    };

    const handleImageStub = () => Alert.alert("提示", "圖片上傳功能將於下一階段接通手機相機後開放！");
    
    const openPicker = (title, options, field) => {
        setPickerConfig({ visible: true, title, options, field });
    };

    const handlePickerSelect = (val) => {
        if (pickerState.field) handleChange(pickerState.field, val);
        setPickerConfig({ ...pickerState, visible: false });
    };

    const handleSubmit = () => {
        if (!formData.name) return Alert.alert("錯誤", "請輸入姓名");
        onSubmit(formData);
    };

    // --- 共用 UI 元件 ---
    const InputField = ({ label, field, placeholder, keyboardType = 'default', isCalc = false }) => (
        <View style={styles.fieldBox}>
            <Text style={[styles.label, { color: theme.textSub }]}>{label}</Text>
            <TextInput 
                style={[styles.input, { backgroundColor: theme.inputBg, borderColor: theme.border, color: theme.textMain }]}
                value={String(formData[field] || '')}
                onChangeText={(val) => isCalc ? handlePriceCalc(field, val) : handleChange(field, val)}
                placeholder={placeholder}
                placeholderTextColor={theme.textSub}
                keyboardType={keyboardType}
            />
        </View>
    );

    const SelectField = ({ label, field, options, title }) => {
        const displayValue = options.find(o => (typeof o === 'object' ? o.val === formData[field] : o === formData[field]));
        const labelStr = typeof displayValue === 'object' ? displayValue.label : displayValue;
        
        return (
            <View style={styles.fieldBox}>
                <Text style={[styles.label, { color: theme.textSub }]}>{label}</Text>
                <TouchableOpacity onPress={() => openPicker(title || label, options, field)} style={[styles.selectBox, { backgroundColor: theme.inputBg, borderColor: theme.border }]}>
                    <Text style={{ color: formData[field] ? theme.textMain : theme.textSub }}>{labelStr || '請選擇'}</Text>
                </TouchableOpacity>
            </View>
        );
    };

    return (
        <SafeAreaView style={styles.safeArea}>
            <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.container}>
                
                {/* 頂部 Header */}
                <View style={[styles.header, { backgroundColor: theme.cardBg, borderBottomColor: theme.border }]}>
                    <View style={styles.headerLeft}>
                        <TouchableOpacity onPress={onCancel} style={styles.closeBtn}><X color={theme.textMain} size={24} /></TouchableOpacity>
                        <Text style={[styles.headerTitle, { color: theme.textMain }]}>{initialData ? '編輯資料' : '新增資料'}</Text>
                        <View style={[styles.badge, isCaseMode ? styles.badgeOrange : styles.badgeBlue]}><Text style={[styles.badgeText, isCaseMode ? styles.textOrange : styles.textBlue]}>{isCaseMode ? '案件模式' : '客戶模式'}</Text></View>
                    </View>
                    <TouchableOpacity onPress={handleSubmit} style={styles.saveBtn}><Save color="white" size={18} /><Text style={styles.saveBtnText}>儲存</Text></TouchableOpacity>
                </View>

                {/* 滾動表單區 */}
                <ScrollView style={[styles.content, { backgroundColor: theme.bg }]} contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
                    
                    {/* 基本資料 */}
                    <View style={[styles.section, { backgroundColor: theme.cardBg, borderColor: theme.border }]}>
                        <SelectField label="分類" field="category" options={appSettings?.categories || DEFAULT_CATEGORIES} />
                        <InputField label={isCaseMode ? '屋主姓名' : '客戶姓名'} field="name" placeholder="請輸入姓名" />
                        <InputField label="聯絡電話" field="phone" placeholder="09xx-xxx-xxx" keyboardType="phone-pad" />
                    </View>

                    {/* 廠商資訊 */}
                    <View style={[styles.section, { backgroundColor: theme.cardBg, borderColor: '#bbf7d0', borderWidth: 2 }]}>
                        <Text style={styles.sectionTitle}><Briefcase color="#16a34a" size={16}/> 配合廠商資訊 (選填)</Text>
                        <View style={styles.row}>
                            <View style={{flex: 1}}><SelectField label="廠商縣市" field="vendorCity" options={Object.keys(REGIONS_DATA)} /></View>
                            <View style={{flex: 1}}><SelectField label="廠商地區" field="vendorDistrict" options={REGIONS_DATA[formData.vendorCity] || []} /></View>
                        </View>
                        <InputField label="服務項目 (自動辨識行業)" field="serviceItems" placeholder="輸入如: 洗選蛋加工..." />
                        <View style={styles.tagsContainer}>
                            {selectedIndustries.map(ind => (
                                <TouchableOpacity key={ind} onPress={() => setSelectedIndustries(prev => prev.filter(i => i !== ind))} style={styles.tag}>
                                    <Text style={styles.tagText}>{ind}</Text><X color="#166534" size={12}/>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>

                    {/* 案件專屬欄位 */}
                    {isCaseMode && (
                        <View style={[styles.section, { backgroundColor: theme.cardBg, borderColor: '#fed7aa', borderWidth: 2 }]}>
                            <Text style={[styles.sectionTitle, { color: '#ea580c' }]}><Warehouse size={16}/> 案件專屬資料</Text>
                            <InputField label="案件名稱" field="caseName" placeholder="例如：美術特區景觀三房" />
                            <SelectField label="指定承辦專員" field="assignedAgent" options={allUsers.map(u => u.name)} />
                            
                            <View style={styles.row}>
                                <View style={{flex: 1}}><InputField label={isRental ? '租金(元)' : '總價(萬)'} field="totalPrice" keyboardType="numeric" isCalc/></View>
                                <View style={{flex: 1}}><InputField label="單價(萬/坪)" field="unitPrice" keyboardType="numeric" isCalc/></View>
                            </View>
                            <View style={styles.row}>
                                <View style={{flex: 1}}><InputField label="土地坪數" field="landPing" keyboardType="numeric" isCalc/></View>
                                <View style={{flex: 1}}><InputField label="建物坪數" field="buildPing" keyboardType="numeric" isCalc/></View>
                            </View>

                            <SelectField label="物件類型" field="propertyType" options={PROPERTY_TYPES} />
                            
                            <View style={styles.row}>
                                <View style={{flex: 1}}><InputField label="道路名稱" field="road" placeholder="XX路" /></View>
                                <View style={{flex: 1}}><InputField label="門牌號碼" field="houseNumber" placeholder="100號" /></View>
                            </View>
                        </View>
                    )}

                    {/* 買方專屬欄位 */}
                    {!isCaseMode && (
                        <View style={[styles.section, { backgroundColor: theme.cardBg, borderColor: theme.border }]}>
                            <InputField label="需求預算 (萬)" field="value" keyboardType="numeric" />
                            <SelectField label="需求類型" field="targetPropertyType" options={PROPERTY_TYPES} />
                            <View style={styles.row}>
                                <View style={{flex: 1}}><InputField label="最小坪數" field="minPing" keyboardType="numeric" /></View>
                                <View style={{flex: 1}}><InputField label="最大坪數" field="maxPing" keyboardType="numeric" /></View>
                            </View>
                        </View>
                    )}

                    {/* 通用資訊 */}
                    <View style={[styles.section, { backgroundColor: theme.cardBg, borderColor: theme.border }]}>
                        <View style={styles.fieldBox}>
                            <Text style={[styles.label, { color: theme.textSub }]}>備註事項</Text>
                            <TextInput 
                                style={[styles.inputMulti, { backgroundColor: theme.inputBg, borderColor: theme.border, color: theme.textMain }]}
                                value={formData.remarks || ''}
                                onChangeText={(val) => handleChange('remarks', val)}
                                placeholder="輸入詳細備註..."
                                placeholderTextColor={theme.textSub}
                                multiline
                            />
                        </View>
                        <SelectField label="來源" field="source" options={isCaseMode ? caseSources : (appSettings?.sources || DEFAULT_SOURCES)} />
                        <SelectField label="狀態" field="status" options={isCaseMode ? caseStatuses : [{val:'new',label:'新客戶'},{val:'contacting',label:'接洽中'},{val:'viewed',label:'已帶看'},{val:'offer',label:'已收斡'},{val:'closed',label:'已成交'},{val:'lost',label:'已無效'}]} />
                        <SelectField label="等級" field="level" options={appSettings?.levels || DEFAULT_LEVELS} />
                    </View>

                    {/* 圖片上傳佔位符 */}
                    {isCaseMode && (
                        <TouchableOpacity onPress={handleImageStub} style={styles.imageStubBox}>
                            <ImageIcon color="#94a3b8" size={32} />
                            <Text style={{color: '#64748b', marginTop: 8, fontWeight: 'bold'}}>點擊上傳物件照片與圖資</Text>
                        </TouchableOpacity>
                    )}

                </ScrollView>
            </KeyboardAvoidingView>

            {/* --- 共用下拉選單 Modal --- */}
            <Modal visible={pickerState.visible} transparent={true} animationType="slide">
                <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={() => setPickerConfig({ ...pickerState, visible: false })}>
                    <View style={[styles.pickerContainer, { backgroundColor: theme.cardBg }]}>
                        <View style={styles.pickerHeader}>
                            <Text style={[styles.pickerTitle, { color: theme.textMain }]}>選擇 {pickerState.title}</Text>
                            <TouchableOpacity onPress={() => setPickerConfig({ ...pickerState, visible: false })}><X color={theme.textSub}/></TouchableOpacity>
                        </View>
                        <ScrollView style={styles.pickerList}>
                            {pickerState.options.map((opt, idx) => {
                                const val = typeof opt === 'object' ? opt.val : opt;
                                const label = typeof opt === 'object' ? opt.label : opt;
                                const isSelected = formData[pickerState.field] === val;
                                return (
                                    <TouchableOpacity key={idx} onPress={() => handlePickerSelect(val)} style={[styles.pickerItem, { borderBottomColor: theme.border }]}>
                                        <Text style={[styles.pickerItemText, isSelected ? { color: '#2563eb', fontWeight: 'bold' } : { color: theme.textMain }]}>{label}</Text>
                                    </TouchableOpacity>
                                );
                            })}
                        </ScrollView>
                    </View>
                </TouchableOpacity>
            </Modal>

        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    safeArea: { flex: 1, backgroundColor: '#ffffff' },
    container: { flex: 1 },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, borderBottomWidth: 1 },
    headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    closeBtn: { padding: 4 },
    headerTitle: { fontSize: 18, fontWeight: 'bold' },
    badge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 12 },
    badgeOrange: { backgroundColor: '#ffedd5' }, badgeBlue: { backgroundColor: '#dbeafe' },
    textOrange: { color: '#ea580c', fontSize: 10, fontWeight: 'bold' }, textBlue: { color: '#2563eb', fontSize: 10, fontWeight: 'bold' },
    saveBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#2563eb', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20 },
    saveBtnText: { color: 'white', fontWeight: 'bold' },
    content: { flex: 1 },
    section: { padding: 16, borderRadius: 16, borderWidth: 1, marginBottom: 16 },
    sectionTitle: { fontSize: 14, fontWeight: 'bold', color: '#16a34a', marginBottom: 12 },
    row: { flexDirection: 'row', gap: 12 },
    fieldBox: { marginBottom: 12 },
    label: { fontSize: 12, fontWeight: 'bold', marginBottom: 6 },
    input: { borderWidth: 1, borderRadius: 8, paddingHorizontal: 12, height: 44, fontSize: 14 },
    inputMulti: { borderWidth: 1, borderRadius: 8, paddingHorizontal: 12, paddingTop: 12, minHeight: 80, fontSize: 14, textAlignVertical: 'top' },
    selectBox: { borderWidth: 1, borderRadius: 8, paddingHorizontal: 12, height: 44, justifyContent: 'center' },
    tagsContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 },
    tag: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#dcfce7', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
    tagText: { color: '#166534', fontSize: 12, fontWeight: 'bold' },
    imageStubBox: { height: 120, borderRadius: 16, borderWidth: 2, borderStyle: 'dashed', borderColor: '#cbd5e1', alignItems: 'center', justifyContent: 'center', backgroundColor: '#f8fafc', marginBottom: 20 },
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
    pickerContainer: { borderTopLeftRadius: 24, borderTopRightRadius: 24, maxHeight: '60%', paddingBottom: 20 },
    pickerHeader: { flexDirection: 'row', justifyContent: 'space-between', padding: 16, borderBottomWidth: 1, borderBottomColor: '#e2e8f0' },
    pickerTitle: { fontSize: 16, fontWeight: 'bold' },
    pickerList: { paddingHorizontal: 16 },
    pickerItem: { paddingVertical: 16, borderBottomWidth: 1 },
    pickerItemText: { fontSize: 16 }
});

export default CustomerForm;