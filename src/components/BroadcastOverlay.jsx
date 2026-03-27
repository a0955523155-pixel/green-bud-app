import React, { useState } from 'react';
import { StyleSheet, Text, View, Image, TouchableOpacity, ScrollView, Modal, Dimensions, Alert, SafeAreaView } from 'react-native';
import { X, Calendar, Users, Briefcase, Tag, MapPin, Maximize2, UserCircle } from 'lucide-react-native';

const { width, height } = Dimensions.get('window');

const BroadcastOverlay = ({ data, onClose, isPresenter }) => {
    const [fullScreenImg, setFullScreenImg] = useState(null);

    if (!data) return null;

    const isCase = ['賣方', '出租', '出租方'].includes(data.category);
    const isRental = data.category?.includes('出租');
    
    const attachments = [
        { label: '地籍圖', src: data.imgCadastral },
        { label: '路線圖', src: data.imgRoute },
        { label: '位置圖', src: data.imgLocation },
        { label: '規劃圖', src: data.imgPlan }
    ].filter(item => item.src);

    const handleClose = () => {
        if (isPresenter) {
            Alert.alert("結束廣播", "您是發起人，確定要結束所有人的廣播畫面嗎？", [
                { text: "取消", style: "cancel" },
                { text: "確定", onPress: () => onClose(true), style: "destructive" }
            ]);
        } else {
            onClose(false);
        }
    };

    return (
        <Modal visible={!!data} transparent animationType="fade" onRequestClose={() => onClose(false)}>
            <SafeAreaView style={styles.overlay}>
                
                {/* 圖片全螢幕預覽 */}
                {fullScreenImg && (
                    <Modal visible={true} transparent animationType="zoom">
                        <View style={styles.fullScreenOverlay}>
                            <TouchableOpacity style={styles.fullScreenClose} onPress={() => setFullScreenImg(null)}>
                                <X color="white" size={32} />
                            </TouchableOpacity>
                            {fullScreenImg.startsWith('data:application/pdf') ? (
                                <Text style={{color:'white', fontSize: 18}}>PDF 無法直接預覽</Text>
                            ) : (
                                <Image source={{ uri: fullScreenImg }} style={styles.fullScreenImage} resizeMode="contain" />
                            )}
                        </View>
                    </Modal>
                )}

                <View style={styles.card}>
                    <TouchableOpacity style={styles.closeBtn} onPress={handleClose}>
                        <X color="white" size={24} />
                    </TouchableOpacity>

                    <ScrollView style={styles.content} contentContainerStyle={{ padding: 20 }}>
                        <View style={styles.headerArea}>
                            {data.photoUrl ? (
                                <Image source={{ uri: data.photoUrl }} style={styles.coverImage} />
                            ) : (
                                <View style={[styles.coverImagePlaceholder, { backgroundColor: isCase ? '#ea580c' : '#2563eb' }]}>
                                    <Text style={styles.coverImageText}>{data.name?.[0]}</Text>
                                </View>
                            )}
                            <View style={styles.headerInfo}>
                                <View style={styles.tagsRow}>
                                    <Text style={[styles.tag, isCase ? styles.tagOrange : styles.tagBlue]}>{data.category}</Text>
                                    <Text style={styles.tagDark}>{data.status}</Text>
                                </View>
                                <Text style={styles.mainTitle}>{isCase ? (data.caseName || data.name) : data.name}</Text>
                                <Text style={styles.subTitle}><MapPin color="#9ca3af" size={16}/> {isCase ? (data.landNo || data.reqRegion) : data.reqRegion}</Text>
                                
                                <View style={styles.priceBox}>
                                    <Text style={styles.priceLabel}>{isCase ? (isRental ? '租金' : '開價') : '預算'}</Text>
                                    <Text style={styles.priceValue}>{isCase ? data.totalPrice : data.value} <Text style={styles.priceUnit}>{isCase && isRental ? '元' : '萬'}</Text></Text>
                                </View>
                            </View>
                        </View>

                        <View style={styles.gridInfo}>
                            <View style={styles.gridItem}><Text style={styles.gridLabel}><Calendar size={12} color="#9ca3af"/> 建檔</Text><Text style={styles.gridValue}>{data.createdAt}</Text></View>
                            <View style={styles.gridItem}><Text style={styles.gridLabel}><Calendar size={12} color="#9ca3af"/> 最新回報</Text><Text style={[styles.gridValue, {color: '#facc15'}]}>{data.lastContact || '無'}</Text></View>
                            {data.subAgent && <View style={styles.gridItem}><Text style={styles.gridLabel}><Users size={12} color="#9ca3af"/> 次要專員</Text><Text style={[styles.gridValue, {color: '#f9a8d4'}]}>{data.subAgent}</Text></View>}
                            {data.industry && <View style={styles.gridItem}><Text style={styles.gridLabel}><Briefcase size={12} color="#9ca3af"/> 行業</Text><Text style={[styles.gridValue, {color: '#93c5fd'}]}>{data.industry}</Text></View>}
                        </View>

                        <View style={styles.detailBox}>
                            <Text style={styles.detailTitle}><LayoutDashboard size={16} color="#9ca3af"/> 詳細備註</Text>
                            <Text style={styles.detailText}>{data.remarks || "無詳細備註"}</Text>
                        </View>

                        {attachments.length > 0 && (
                            <View style={styles.attachmentsBox}>
                                <Text style={styles.detailTitle}><MapPin size={16} color="#9ca3af"/> 相關圖資</Text>
                                <View style={styles.attachmentsGrid}>
                                    {attachments.map((img, idx) => (
                                        <TouchableOpacity key={idx} style={styles.attachmentItem} onPress={() => setFullScreenImg(img.src)}>
                                            <Image source={{ uri: img.src }} style={styles.attachmentImg} />
                                            <View style={styles.attachmentLabelBox}><Text style={styles.attachmentLabel}>{img.label}</Text></View>
                                        </TouchableOpacity>
                                    ))}
                                </View>
                            </View>
                        )}
                    </ScrollView>
                    <View style={styles.footer}><Text style={styles.footerText}>BROADCAST MODE • GREENSHOOT TEAM</Text></View>
                </View>
            </SafeAreaView>
        </Modal>
    );
};

const styles = StyleSheet.create({
    overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.9)', justifyContent: 'center', padding: 10 },
    card: { flex: 1, backgroundColor: '#0f172a', borderRadius: 24, borderWidth: 1, borderColor: '#334155', overflow: 'hidden' },
    closeBtn: { position: 'absolute', top: 16, right: 16, zIndex: 10, padding: 8, backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 20 },
    content: { flex: 1 },
    headerArea: { flexDirection: 'column', gap: 16, borderBottomWidth: 1, borderBottomColor: '#334155', paddingBottom: 20, marginBottom: 20 },
    coverImage: { width: '100%', height: 200, borderRadius: 16, borderWidth: 1, borderColor: '#475569' },
    coverImagePlaceholder: { width: '100%', height: 200, borderRadius: 16, justifyContent: 'center', alignItems: 'center' },
    coverImageText: { fontSize: 60, fontWeight: 'bold', color: 'white' },
    headerInfo: { flex: 1 },
    tagsRow: { flexDirection: 'row', gap: 8, marginBottom: 8 },
    tag: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 20, fontSize: 14, fontWeight: 'bold', overflow: 'hidden' },
    tagOrange: { backgroundColor: 'rgba(249, 115, 22, 0.2)', color: '#fb923c' },
    tagBlue: { backgroundColor: 'rgba(59, 130, 246, 0.2)', color: '#60a5fa' },
    tagDark: { backgroundColor: '#334155', color: 'white', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 20, fontSize: 14, fontWeight: 'bold', overflow: 'hidden' },
    mainTitle: { fontSize: 32, fontWeight: '900', color: 'white', marginBottom: 8 },
    subTitle: { fontSize: 18, color: '#d1d5db', marginBottom: 12, flex: 1 },
    priceBox: { backgroundColor: 'rgba(30, 41, 59, 0.8)', padding: 16, borderRadius: 16, borderWidth: 1, borderColor: '#475569', alignSelf: 'flex-start' },
    priceLabel: { color: '#9ca3af', fontSize: 12, fontWeight: 'bold', marginBottom: 4 },
    priceValue: { fontSize: 36, fontWeight: '900', color: '#4ade80' },
    priceUnit: { fontSize: 16, color: '#6b7280' },
    gridInfo: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 20 },
    gridItem: { flex: 1, minWidth: '45%', backgroundColor: 'rgba(30, 41, 59, 0.5)', padding: 12, borderRadius: 12, borderWidth: 1, borderColor: '#334155' },
    gridLabel: { color: '#6b7280', fontSize: 12, marginBottom: 4 },
    gridValue: { color: 'white', fontSize: 16, fontWeight: 'bold' },
    detailBox: { backgroundColor: '#1e293b', padding: 16, borderRadius: 16, borderWidth: 1, borderColor: '#334155', marginBottom: 20 },
    detailTitle: { color: '#9ca3af', fontSize: 16, fontWeight: 'bold', marginBottom: 8 },
    detailText: { color: '#e5e7eb', fontSize: 18, lineHeight: 28 },
    attachmentsBox: { borderTopWidth: 1, borderTopColor: '#334155', paddingTop: 20 },
    attachmentsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
    attachmentItem: { width: (width - 60) / 2, height: 120, borderRadius: 12, overflow: 'hidden', borderWidth: 1, borderColor: '#475569' },
    attachmentImg: { width: '100%', height: '100%' },
    attachmentLabelBox: { position: 'absolute', top: 4, left: 4, backgroundColor: 'rgba(0,0,0,0.7)', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 },
    attachmentLabel: { color: 'white', fontSize: 10, fontWeight: 'bold' },
    footer: { backgroundColor: '#020617', padding: 12, alignItems: 'center', borderTopWidth: 1, borderTopColor: '#1e293b' },
    footerText: { color: '#475569', fontSize: 10, fontWeight: 'bold', letterSpacing: 2 },
    fullScreenOverlay: { flex: 1, backgroundColor: 'black', justifyContent: 'center', alignItems: 'center' },
    fullScreenClose: { position: 'absolute', top: 50, right: 20, zIndex: 100 },
    fullScreenImage: { width: '100%', height: '100%' }
});

export default BroadcastOverlay;