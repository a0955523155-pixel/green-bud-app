import React, { useState, useEffect, useRef } from 'react';
import { StyleSheet, Text, View, Animated, Easing, TouchableOpacity, Dimensions } from 'react-native';
import { Megaphone, X } from 'lucide-react-native';

const { width } = Dimensions.get('window');

const Marquee = ({ text, darkMode }) => {
    const [isVisible, setIsVisible] = useState(true);
    const translateX = useRef(new Animated.Value(width)).current;

    useEffect(() => {
        if (!text || !isVisible) return;
        
        Animated.loop(
            Animated.timing(translateX, {
                toValue: -width * 2, // 確保文字完全滑出畫面
                duration: 12000,     // 滑動速度
                easing: Easing.linear,
                useNativeDriver: true,
            })
        ).start();
    }, [text, isVisible]);

    if (!text || !isVisible) return null;

    const theme = {
        bg: darkMode ? 'rgba(30, 58, 138, 0.9)' : '#2563eb',
        text: darkMode ? '#bfdbfe' : '#ffffff',
    };

    return (
        <View style={[styles.container, { backgroundColor: theme.bg }]}>
            <View style={[styles.iconBox, { backgroundColor: theme.bg }]}>
                <Megaphone color={theme.text} size={16} />
            </View>
            
            <View style={styles.track}>
                <Animated.Text style={[styles.text, { color: theme.text, transform: [{ translateX }] }]} numberOfLines={1}>
                    {text}
                </Animated.Text>
            </View>

            <TouchableOpacity onPress={() => setIsVisible(false)} style={styles.closeBtn}>
                <X color={theme.text} size={14} />
            </TouchableOpacity>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, zIndex: 40, overflow: 'hidden' },
    iconBox: { paddingHorizontal: 12, zIndex: 10, justifyContent: 'center' },
    track: { flex: 1, overflow: 'hidden', justifyContent: 'center' },
    text: { fontSize: 14, fontWeight: 'bold' },
    closeBtn: { paddingHorizontal: 12, paddingVertical: 4, zIndex: 10 }
});

export default Marquee;