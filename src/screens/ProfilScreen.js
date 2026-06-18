import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useApp } from '../AppContext';
import { COLORS, TYPOGRAPHY, SHADOW } from '../constants/Theme';
import TwinkleStars from '../components/TwinkleStars';

export default function ProfilScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const { user, logout, activeRoom, bookings } = useApp();

  // Filter hanya booking milik user yang sedang login
  const userBookings = bookings
    .filter(b => b.biodata?.email === user?.email)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)); // terbaru duluan

  // Ambil booking aktif terbaru (approved/active/confirmed)
  const activeBooking = userBookings.find(
    b => b.status === 'confirmed' || b.status === 'approved' || b.status === 'active'
  ) || userBookings[0] || null;

  const payHistory = activeBooking ? activeBooking.monthlyPayments || [] : [];

  // Info kamar dari booking aktif user ini
  const activeRoomInfo = activeBooking?.rooms?.[0] || activeRoom;

  const handleLogout = async () => {
    try {
      navigation.reset({
        index: 0,
        routes: [{ name: 'Login' }],
      });
      await logout();
    } catch (e) {
      await logout();
    }
  };

  const stats = [
    { label: 'Pesanan', value: userBookings.length.toString() },
    { label: 'Kamar Aktif', value: activeRoomInfo ? '1' : '—' },
    { label: 'Status', value: activeRoomInfo ? 'Aktif' : 'Baru' },
  ];

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.canvas }}>
      {/* Header with red-pink-purple gradient and twinkling stars */}
      <LinearGradient
        colors={[COLORS.gradientStart, COLORS.gradientMid, COLORS.gradientEnd]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.header, { paddingTop: insets.top + 20 }]}
      >
        <TwinkleStars height={260} />
        
        <View style={styles.avatarRing}>
          <Text style={styles.avatarText}>{user?.name?.[0]?.toUpperCase() || '?'}</Text>
        </View>
        <Text style={styles.userName}>{user?.name || 'Penyewa Twin Kost'}</Text>
        <Text style={styles.userEmail}>{user?.email || '—'}</Text>
        {user?.phone ? <Text style={styles.userPhone}>{user.phone}</Text> : null}

        {/* Stats row */}
        <View style={styles.statsRow}>
          {stats.map(s => (
            <View key={s.label} style={styles.statItem}>
              <Text style={styles.statValue}>{s.value}</Text>
              <Text style={styles.statLabel}>{s.label}</Text>
            </View>
          ))}
        </View>
      </LinearGradient>

      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Payment reminder */}
        <View style={styles.reminderCard}>
          <Text style={styles.reminderTitle}>⏰  Jadwal Pembayaran</Text>
          <Text style={styles.reminderText}>
            Iuran kost dibayar setiap bulan paling lambat{' '}
            <Text style={styles.reminderBold}>tanggal 5</Text>.
          </Text>
          {activeRoomInfo && (
            <View style={styles.activeRoomTag}>
              <Text style={styles.activeRoomText}>Kamar Aktif: {activeRoomInfo.name}</Text>
            </View>
          )}
        </View>

        {/* Monthly table */}
        <Text style={styles.sectionTitle}>Rekapan Pembayaran Bulanan</Text>
        <View style={styles.tableCard}>
          <View style={styles.tableHead}>
            <Text style={[styles.headCell, { flex: 2 }]}>Periode</Text>
            <Text style={[styles.headCell, { flex: 1, textAlign: 'center' }]}>Status</Text>
            <Text style={[styles.headCell, { flex: 0.5, textAlign: 'right' }]}></Text>
          </View>
          {payHistory.length === 0 ? (
            <View style={{ padding: 24, alignItems: 'center' }}>
              <Text style={{ fontSize: 13, color: COLORS.inkLight, fontStyle: 'italic', textAlign: 'center' }}>
                Belum ada sewa aktif atau riwayat pembayaran. Silakan lakukan pemesanan kamar terlebih dahulu.
              </Text>
            </View>
          ) : (
            payHistory.map((item, idx) => {
              const isPending = item.pendingVerification;
              const statusText = item.paid ? 'Lunas' : isPending ? 'Menunggu Verifikasi' : 'Belum Bayar';
              const statusColor = item.paid ? COLORS.success : isPending ? COLORS.warning : COLORS.error;
              const statusIcon = item.paid ? '✅' : isPending ? '⏳' : '❌';
              return (
                <View key={idx} style={styles.tableRow}>
                  <Text style={[styles.cellText, { flex: 2 }]}>{item.month}</Text>
                  <Text style={[
                    styles.cellText,
                    { flex: 1.2, textAlign: 'center', fontWeight: '700', color: statusColor }
                  ]}>
                    {statusText}
                  </Text>
                  <Text style={[styles.cellText, { flex: 0.5, textAlign: 'right', fontSize: 15 }]}>
                    {statusIcon}
                  </Text>
                </View>
              );
            })
          )}
        </View>

        {/* Quick links */}
        <Text style={styles.sectionTitle}>Menu</Text>
        <View style={styles.menuCard}>
          {[
            { icon: '📋', label: 'Pesanan Saya',  route: 'MyBooking' },
            { icon: '🗺️', label: 'Lokasi Kost',  route: 'Map' },
            { icon: '🛒', label: 'Keranjang',     route: 'Cart' },
          ].map(item => (
            <TouchableOpacity
              key={item.label}
              style={styles.menuItem}
              onPress={() => navigation.navigate(item.route)}
              activeOpacity={0.8}
            >
              <Text style={styles.menuIcon}>{item.icon}</Text>
              <Text style={styles.menuLabel}>{item.label}</Text>
              <Text style={styles.menuArrow}>›</Text>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout} activeOpacity={0.85}>
          <Text style={styles.logoutText}>Keluar dari Akun</Text>
        </TouchableOpacity>

        <Text style={styles.versionText}>Twin Kost · Surakarta</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    paddingHorizontal: 24, paddingBottom: 28,
    borderBottomLeftRadius: 28, borderBottomRightRadius: 28,
    overflow: 'hidden',
  },
  orb1: {
    position: 'absolute', width: 200, height: 200, borderRadius: 100,
    backgroundColor: 'rgba(255,255,255,0.06)', top: -60, right: -60,
  },
  orb2: {
    position: 'absolute', width: 130, height: 130, borderRadius: 65,
    backgroundColor: 'rgba(255,255,255,0.04)', bottom: -20, left: 20,
  },
  avatarRing: {
    width: 72, height: 72, borderRadius: 36,
    backgroundColor: 'rgba(255,255,255,0.22)',
    justifyContent: 'center', alignItems: 'center',
    marginBottom: 12,
    borderWidth: 2.5, borderColor: 'rgba(255,255,255,0.4)',
  },
  avatarText: {
    ...TYPOGRAPHY.display,
    fontSize: 28, fontWeight: '700', color: '#fff',
  },
  userName:  { fontSize: 20, fontWeight: '700', color: '#fff', ...TYPOGRAPHY.title },
  userEmail: { fontSize: 13, color: 'rgba(255,255,255,0.72)', marginTop: 3 },
  userPhone: { fontSize: 12, color: 'rgba(255,255,255,0.6)',  marginTop: 2 },

  statsRow: {
    flexDirection: 'row', marginTop: 20, gap: 1,
    backgroundColor: 'rgba(255,255,255,0.12)', borderRadius: 16, overflow: 'hidden',
  },
  statItem: {
    flex: 1, alignItems: 'center', paddingVertical: 12,
    borderRightWidth: 1, borderRightColor: 'rgba(255,255,255,0.15)',
  },
  statValue: { fontSize: 18, fontWeight: '700', color: '#fff', ...TYPOGRAPHY.display },
  statLabel: { fontSize: 10, color: 'rgba(255,255,255,0.65)', marginTop: 2 },

  scroll: { padding: 20, paddingBottom: 48 },

  reminderCard: {
    backgroundColor: COLORS.surfaceAlt, borderRadius: 16,
    padding: 16, marginBottom: 20,
    borderWidth: 1, borderColor: COLORS.blush,
  },
  reminderTitle: {
    ...TYPOGRAPHY.title,
    fontSize: 14, fontWeight: '700', color: COLORS.primary, marginBottom: 6,
  },
  reminderText: { fontSize: 13, color: COLORS.inkMid, lineHeight: 19 },
  reminderBold: { fontWeight: '700', color: COLORS.primary },
  activeRoomTag: {
    marginTop: 10, alignSelf: 'flex-start',
    backgroundColor: COLORS.primary,
    paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8,
  },
  activeRoomText: { color: '#fff', fontSize: 11, fontWeight: '600' },

  sectionTitle: {
    ...TYPOGRAPHY.title,
    fontSize: 16, fontWeight: '700', color: COLORS.ink,
    marginBottom: 10,
  },
  tableCard: {
    backgroundColor: COLORS.surface, borderRadius: 16,
    overflow: 'hidden', marginBottom: 24,
    ...SHADOW.sm,
  },
  tableHead: {
    flexDirection: 'row', backgroundColor: COLORS.primary, padding: 12,
  },
  headCell:  { color: '#fff', fontWeight: '700', fontSize: 12 },
  tableRow: {
    flexDirection: 'row', padding: 14,
    borderBottomWidth: 1, borderBottomColor: COLORS.inkGhost,
    alignItems: 'center',
  },
  cellText:   { fontSize: 13, color: COLORS.ink },
  cellPaid:   { color: COLORS.success },
  cellUnpaid: { color: COLORS.error },

  menuCard: {
    backgroundColor: COLORS.surface, borderRadius: 16,
    overflow: 'hidden', marginBottom: 20,
    ...SHADOW.sm,
  },
  menuItem: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 16, paddingVertical: 15,
    borderBottomWidth: 1, borderBottomColor: COLORS.inkGhost,
    gap: 12,
  },
  menuIcon:  { fontSize: 20 },
  menuLabel: { flex: 1, fontSize: 14, fontWeight: '600', color: COLORS.ink },
  menuArrow: { fontSize: 20, color: COLORS.inkGhost },

  logoutBtn: {
    backgroundColor: COLORS.surface, borderRadius: 14,
    paddingVertical: 15, alignItems: 'center',
    borderWidth: 1.5, borderColor: COLORS.error,
    ...SHADOW.sm,
  },
  logoutText: { fontSize: 14, fontWeight: '700', color: COLORS.error },

  versionText: {
    textAlign: 'center', fontSize: 11, color: COLORS.inkGhost, marginTop: 20,
  },
});