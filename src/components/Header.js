import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, TYPOGRAPHY, RADIUS } from '../constants/Theme';
import TwinkleStars from './TwinkleStars';

export default function Header({ title, subtitle, onBack, rightElement, style }) {
  const insets = useSafeAreaInsets();

  return (
    <LinearGradient
      colors={[COLORS.gradientStart, COLORS.gradientMid, COLORS.gradientEnd]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[styles.wrap, { paddingTop: insets.top + 14 }, style]}
    >
      <TwinkleStars height={100} />
      
      <View style={styles.row}>
        {onBack ? (
          <TouchableOpacity onPress={onBack} style={styles.backBtn} activeOpacity={0.7}>
            <Text style={styles.backArrow}>←</Text>
          </TouchableOpacity>
        ) : (
          <View style={styles.spacer} />
        )}

        <View style={styles.titleWrap}>
          <Text style={styles.title}>{title}</Text>
          {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
        </View>

        {rightElement || <View style={styles.spacer} />}
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  wrap: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 20,
    paddingBottom: 22,
    overflow: 'hidden',
  },
  orb1: {
    position: 'absolute',
    width: 160, height: 160, borderRadius: 80,
    backgroundColor: 'rgba(255,255,255,0.06)',
    top: -50, right: -30,
  },
  orb2: {
    position: 'absolute',
    width: 90, height: 90, borderRadius: 45,
    backgroundColor: 'rgba(255,255,255,0.04)',
    top: 30, right: 80,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backBtn: {
    width: 38, height: 38, borderRadius: 19,
    backgroundColor: 'rgba(255,255,255,0.18)',
    justifyContent: 'center', alignItems: 'center',
  },
  backArrow: { fontSize: 18, color: '#fff', fontWeight: '600', marginTop: -1 },
  spacer: { width: 38 },
  titleWrap: { flex: 1, alignItems: 'center', paddingHorizontal: 8 },
  title: {
    ...TYPOGRAPHY.title,
    fontSize: 19, fontWeight: '700',
    color: '#fff',
    letterSpacing: 0.2,
  },
  subtitle: {
    fontSize: 11, color: 'rgba(255,255,255,0.75)',
    marginTop: 2, letterSpacing: 0.3,
  },
});