import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, SafeAreaView, ActivityIndicator, RefreshControl } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import { COLORS, TYPOGRAPHY, RADIUS, SHADOW } from '../constants/Theme';

export default function AdminUserListScreen({ navigation }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadUsers = async () => {
    try {
      // Ambil dari registeredUsers (sumber utama dari register)
      const rawUsers = await AsyncStorage.getItem('registeredUsers');
      const registeredUsers = rawUsers ? JSON.parse(rawUsers) : [];

      // Ambil juga dari bookings — untuk melengkapi jika ada user lama
      const rawBookings = await AsyncStorage.getItem('bookings');
      const bookings = rawBookings ? JSON.parse(rawBookings) : [];

      // Kumpulkan user dari biodata booking yang mungkin belum ada di registeredUsers
      const bookingUsers = [];
      bookings.forEach(b => {
        if (b.biodata?.email) {
          const alreadyInList = registeredUsers.some(u => u.email === b.biodata.email);
          const alreadyInBookingUsers = bookingUsers.some(u => u.email === b.biodata.email);
          if (!alreadyInList && !alreadyInBookingUsers) {
            bookingUsers.push({
              id: b.biodata.email,
              name: b.biodata.name || b.biodata.fullName || 'Tidak Diketahui',
              email: b.biodata.email,
              phone: b.biodata.phone || '-',
              avatar: '👤',
              registeredAt: b.createdAt,
            });
          }
        }
      });

      // Gabungkan dan urutkan terbaru duluan
      const allUsers = [...registeredUsers, ...bookingUsers].sort(
        (a, b) => new Date(b.registeredAt || 0) - new Date(a.registeredAt || 0)
      );

      setUsers(allUsers);
    } catch (e) {
      console.log('Error loading users:', e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Reload setiap kali screen difokuskan (masuk ke halaman ini)
  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      loadUsers();
    }, [])
  );

  const onRefresh = () => {
    setRefreshing(true);
    loadUsers();
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '-';
    try {
      return new Date(dateStr).toLocaleDateString('id-ID', {
        day: 'numeric', month: 'long', year: 'numeric',
      });
    } catch {
      return '-';
    }
  };

  const renderItem = ({ item, index }) => (
    <View style={styles.card}>
      <View style={styles.indexBadge}>
        <Text style={styles.indexText}>{index + 1}</Text>
      </View>
      <View style={styles.avatarWrap}>
        <Text style={styles.avatar}>{item.avatar || '👤'}</Text>
      </View>
      <View style={styles.cardInfo}>
        <Text style={styles.userName}>{item.name}</Text>
        <Text style={styles.userEmail}>✉️  {item.email}</Text>
        {item.phone && item.phone !== '-' && (
          <Text style={styles.userPhone}>📞  {item.phone}</Text>
        )}
        <Text style={styles.userDate}>🗓  Daftar: {formatDate(item.registeredAt)}</Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={[COLORS.gradientStart, COLORS.gradientMid, COLORS.gradientEnd]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backBtnText}>← Kembali</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Daftar Penghuni</Text>
        <Text style={styles.headerSubtitle}>
          {loading ? 'Memuat...' : `${users.length} pengguna terdaftar`}
        </Text>
      </LinearGradient>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loadingText}>Memuat daftar penghuni...</Text>
        </View>
      ) : (
        <FlatList
          data={users}
          keyExtractor={item => item.id?.toString() || item.email}
          renderItem={renderItem}
          contentContainerStyle={styles.listContainer}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={[COLORS.primary]}
              tintColor={COLORS.primary}
            />
          }
          ListEmptyComponent={
            <View style={styles.emptyWrap}>
              <Text style={styles.emptyIcon}>👥</Text>
              <Text style={styles.emptyTitle}>Belum ada pengguna</Text>
              <Text style={styles.emptyText}>Pengguna yang mendaftar akan muncul di sini.</Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.canvas },
  header: {
    padding: 20,
    paddingTop: 40,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  backBtn: { marginBottom: 15 },
  backBtnText: { color: '#fff', fontSize: 14, fontWeight: '600' },
  headerTitle: { ...TYPOGRAPHY.title, fontSize: 24, color: '#fff', fontWeight: '700' },
  headerSubtitle: { color: 'rgba(255,255,255,0.85)', fontSize: 13, marginTop: 4 },
  listContainer: { padding: 16, paddingBottom: 40 },
  card: {
    backgroundColor: COLORS.surface,
    padding: 14,
    borderRadius: RADIUS.md,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    ...SHADOW.sm,
    borderWidth: 1,
    borderColor: COLORS.inkGhost,
  },
  indexBadge: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: COLORS.primary + '20',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  indexText: { fontSize: 11, fontWeight: '700', color: COLORS.primary },
  avatarWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.surfaceAlt,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
    borderWidth: 1.5,
    borderColor: COLORS.blush,
  },
  avatar: { fontSize: 22 },
  cardInfo: { flex: 1 },
  userName: { fontSize: 15, fontWeight: '700', color: COLORS.ink, marginBottom: 2 },
  userEmail: { fontSize: 12, color: COLORS.inkMid, marginBottom: 1 },
  userPhone: { fontSize: 12, color: COLORS.inkLight, marginBottom: 1 },
  userDate: { fontSize: 10, color: COLORS.inkGhost, marginTop: 2 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 10 },
  loadingText: { fontSize: 13, color: COLORS.inkLight, marginTop: 8 },
  emptyWrap: { alignItems: 'center', marginTop: 60, gap: 8 },
  emptyIcon: { fontSize: 48, marginBottom: 8 },
  emptyTitle: { fontSize: 16, fontWeight: '700', color: COLORS.ink },
  emptyText: { fontSize: 13, color: COLORS.inkLight, textAlign: 'center', paddingHorizontal: 32 },
});
