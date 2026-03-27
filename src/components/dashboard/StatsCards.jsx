import React from 'react';
import { StyleSheet, Text, View, Dimensions } from 'react-native';
import { DollarSign, CheckCircle, Target, Users } from 'lucide-react-native';

const { width } = Dimensions.get('window');

const StatsCards = ({ stats, darkMode }) => {
    const { totalRevenue = 0, counts = {} } = stats || {};
    const theme = { bg: darkMode ? '#0f172a' : '#ffffff', textMain: darkMode ? '#ffffff' : '#1f2937', textSub: darkMode ? '#94a3b8' : '#6b7280', border: darkMode ? '#1e293b' : '#f3f4f6' };

    const Card = ({ icon: Icon, color, bgLight, title, value, unit }) => (
        <View style={[styles.card, { backgroundColor: theme.bg, borderColor: theme.border }]}>
            <View style={[styles.iconBox, { backgroundColor: bgLight }]}>
                <Icon color={color} size={24} />
            </View>
            <View style={styles.info}>
                <Text style={[styles.title, { color: theme.textSub }]}>{title}</Text>
                <Text style={[styles.value, { color: theme.textMain }]} numberOfLines={1} adjustsFontSizeToFit>
                    {value} <Text style={styles.unit}>{unit}</Text>
                </Text>
            </View>
        </View>
    );

    return (
        <View style={styles.container}>
            <Card icon={DollarSign} color="#2563eb" bgLight={darkMode ? '#1e3a8a' : '#dbeafe'} title="總業績" value={`NT$ ${Number(totalRevenue).toLocaleString()}`} unit="" />
            <Card icon={CheckCircle} color="#16a34a" bgLight={darkMode ? '#14532d' : '#dcfce7'} title="總成交數" value={counts.won || 0} unit="件" />
            <Card icon={Target} color="#ea580c" bgLight={darkMode ? '#7c2d12' : '#ffedd5'} title="新增案件 (賣/租)" value={counts.cases || 0} unit="件" />
            <Card icon={Users} color="#9333ea" bgLight={darkMode ? '#581c87' : '#f3e8ff'} title="新增客源 (買方)" value={counts.buyers || 0} unit="人" />
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 20 },
    card: { width: (width - 44) / 2, padding: 16, borderRadius: 20, borderWidth: 1, flexDirection: 'column', gap: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, elevation: 2 },
    iconBox: { width: 48, height: 48, borderRadius: 14, justifyContent: 'center', alignItems: 'center' },
    info: { flex: 1 },
    title: { fontSize: 12, fontWeight: 'bold', marginBottom: 4 },
    value: { fontSize: 20, fontWeight: '900' },
    unit: { fontSize: 12, fontWeight: 'normal' }
});

export default StatsCards;