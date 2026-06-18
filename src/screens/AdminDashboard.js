import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useApp } from '../AppContext';
import { COLORS, TYPOGRAPHY, RADIUS, SHADOW } from '../constants/Theme';

const { width } = Dimensions.get('window');

export default function AdminDashboard({ navigation }) {
  const { user, logout } = useApp();

  const handleLogout = async () => {
    await logout();
    navigation.reset({
      index: 0,
      routes: [{ name: 'Login' }],
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={[COLORS.gradientStart, COLORS.gradientMid, COLORS.gradientEnd]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        <View style={styles.topBar}>
          <Text style={styles.greeting}>Halo, {user?.name || 'Admin'} 👑</Text>
          <Text style={styles.subtitle}>Selamat datang di Dashboard Admin</Text>
        </View>
      </LinearGradient>

      <View style={styles.content}>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Menu Admin</Text>
          <Text style={styles.cardDesc}>
            Pilih menu di bawah untuk mengelola operasional Twin Kost.
          </Text>

          <View style={styles.actionGrid}>
            <TouchableOpacity style={styles.actionBtn} onPress={() => navigation.navigate('AdminManageRoom')} activeOpacity={0.8}>
              <Text style={styles.actionIcon}>🏠</Text>
              <Text style={styles.actionText}>Kelola Kamar</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionBtn} onPress={() => navigation.navigate('AdminUserList')} activeOpacity={0.8}>
              <Text style={styles.actionIcon}>👥</Text>
              <Text style={styles.actionText}>Daftar User</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.actionBtn, { width: '100%' }]} onPress={() => navigation.navigate('AdminPayment')} activeOpacity={0.8}>
              <Text style={styles.actionIcon}>💰</Text>
              <Text style={styles.actionText}>Pembayaran</Text>
            </TouchableOpacity>
          </View>
        </View>

        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout} activeOpacity={0.8}>
          <Text style={styles.logoutBtnText}>Keluar (Logout)</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.canvas },
  header: {
    paddingHorizontal: 20,
    paddingTop: 40,
    paddingBottom: 30,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    ...SHADOW.md,
  },
  topBar: {
    marginTop: 10,
  },
  greeting: {
    ...TYPOGRAPHY.display,
    fontSize: 26,
    fontWeight: '700',
    color: '#fff',
  },
  subtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 6,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: 20,
    ...SHADOW.sm,
    marginBottom: 20,
  },
  cardTitle: {
    ...TYPOGRAPHY.title,
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.ink,
    marginBottom: 8,
  },
  cardDesc: {
    fontSize: 13,
    color: COLORS.inkLight,
    lineHeight: 20,
    marginBottom: 20,
  },
  actionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  actionBtn: {
    width: '48%', // Ensures 2 items per row with space in between
    backgroundColor: COLORS.surfaceAlt,
    paddingVertical: 20,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.inkGhost,
    marginBottom: 16,
    ...SHADOW.sm,
  },
  actionIcon: {
    fontSize: 24,
    marginBottom: 8,
  },
  actionText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.inkMid,
  },
  logoutBtn: {
    backgroundColor: COLORS.error || '#ff6b6b',
    paddingVertical: 16,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    ...SHADOW.sm,
  },
  logoutBtnText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '700',
  },
});
