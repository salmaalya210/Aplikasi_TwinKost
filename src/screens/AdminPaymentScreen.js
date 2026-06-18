import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, SafeAreaView, Image, ScrollView } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useApp } from '../AppContext';
import { COLORS, TYPOGRAPHY, RADIUS, SHADOW } from '../constants/Theme';

export default function AdminPaymentScreen({ navigation }) {
  const { bookings, approveBooking, approveMonthPayment } = useApp();

  const handleApproveBooking = async (id) => {
    await approveBooking(id);
    alert('Pesanan berhasil disetujui!');
  };

  const handleApproveMonth = async (bookingId, monthIdx) => {
    await approveMonthPayment(bookingId, monthIdx);
    alert('Pembayaran bulanan berhasil disetujui!');
  };

  const renderItem = ({ item }) => {
    const roomName = item.rooms?.[0]?.name || 'Kamar';
    const userName = item.biodata?.name || item.biodata?.fullName || 'Anonim';
    const userEmail = item.biodata?.email || '-';
    const userPhone = item.biodata?.phone || '-';

    const pendingMonthIdx = item.monthlyPayments?.findIndex(m => m.pendingVerification);
    const hasPendingMonth = pendingMonthIdx !== undefined && pendingMonthIdx !== -1;

    const isNewBooking = item.status === 'pending';
    const isApproved = item.status === 'approved' || item.status === 'active' || item.status === 'confirmed';

    // Status dan warna badge
    let statusText = '';
    let statusColor = COLORS.inkLight;

    if (isNewBooking) {
      statusText = '⏳ Pesanan Baru (Menunggu Persetujuan)';
      statusColor = COLORS.gold;
    } else if (hasPendingMonth) {
      statusText = '⏳ Tagihan Bulanan (Menunggu Persetujuan)';
      statusColor = COLORS.gold;
    } else if (isApproved) {
      statusText = '✅ Pesanan Disetujui';
      statusColor = COLORS.success;
    } else {
      statusText = '📋 Riwayat';
      statusColor = COLORS.inkLight;
    }

    let proofImage = null;
    let proofNote = '';

    if (isNewBooking) {
      proofImage = item.proofImage;
      proofNote = item.proofNote;
    } else if (hasPendingMonth) {
      proofImage = item.monthlyPayments[pendingMonthIdx].proofImage;
      proofNote = item.monthlyPayments[pendingMonthIdx].note;
    }

    // Hitung jumlah bulan lunas
    const totalPaid = item.monthlyPayments?.filter(m => m.paid).length || 0;
    const totalMonths = item.monthlyPayments?.length || 0;

    return (
      <View style={[styles.card, isApproved && !hasPendingMonth && styles.cardApproved]}>
        <View style={styles.cardInfo}>
          <Text style={styles.roomName}>{roomName}</Text>
          <Text style={styles.userName}>👤 {userName}</Text>
          <Text style={styles.userDetail}>✉️ {userEmail}  |  📞 {userPhone}</Text>
          <Text style={styles.bookingDate}>ID Pesanan: {item.id}</Text>

          <View style={[styles.statusTag, { backgroundColor: statusColor + '20' }]}>
            <Text style={[styles.statusText, { color: statusColor }]}>{statusText}</Text>
          </View>

          {/* Progress pembayaran bulanan */}
          {totalMonths > 0 && (
            <View style={styles.progressRow}>
              <Text style={styles.progressText}>
                💰 Terbayar: {totalPaid}/{totalMonths} bulan
              </Text>
            </View>
          )}

          {/* Bukti pembayaran (hanya tampil jika ada yang pending) */}
          {(proofImage || proofNote) && (
            <View style={styles.proofSection}>
              <Text style={styles.proofTitle}>📄 Bukti Pembayaran:</Text>
              {proofImage && (
                <Image source={{ uri: proofImage }} style={styles.proofImg} resizeMode="contain" />
              )}
              {proofNote ? (
                <Text style={styles.proofNoteText}>Catatan: {proofNote}</Text>
              ) : null}
            </View>
          )}

          {/* Riwayat pembayaran bulanan */}
          {isApproved && item.monthlyPayments && item.monthlyPayments.length > 0 && (
            <View style={styles.historySection}>
              <Text style={styles.historyTitle}>📅 Riwayat Pembayaran Bulanan:</Text>
              {item.monthlyPayments.map((mp, idx) => {
                const mpStatus = mp.paid
                  ? '✅ Lunas'
                  : mp.pendingVerification
                  ? '⏳ Menunggu Verifikasi'
                  : '❌ Belum Bayar';
                const mpColor = mp.paid
                  ? COLORS.success
                  : mp.pendingVerification
                  ? COLORS.gold
                  : COLORS.error;
                return (
                  <View key={idx} style={styles.historyRow}>
                    <Text style={styles.historyMonth}>{mp.month}</Text>
                    <Text style={[styles.historyStatus, { color: mpColor }]}>{mpStatus}</Text>
                  </View>
                );
              })}
            </View>
          )}
        </View>

        {/* Tombol aksi — hanya tampil jika ada yang perlu disetujui */}
        {(isNewBooking || hasPendingMonth) && (
          <View style={styles.actionCol}>
            {isNewBooking && (
              <TouchableOpacity style={styles.approveBtn} onPress={() => handleApproveBooking(item.id)}>
                <Text style={styles.approveBtnText}>Setujui{'\n'}Pesanan</Text>
              </TouchableOpacity>
            )}
            {!isNewBooking && hasPendingMonth && (
              <TouchableOpacity style={styles.approveBtn} onPress={() => handleApproveMonth(item.id, pendingMonthIdx)}>
                <Text style={styles.approveBtnText}>Setujui{'\n'}Tagihan</Text>
              </TouchableOpacity>
            )}
          </View>
        )}
      </View>
    );
  };

  const pendingCount = bookings.filter(b => {
    const pendingMonthIdx = b.monthlyPayments?.findIndex(m => m.pendingVerification);
    const hasPendingMonth = pendingMonthIdx !== undefined && pendingMonthIdx !== -1;
    return b.status === 'pending' || hasPendingMonth;
  }).length;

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
        <Text style={styles.headerTitle}>Manajemen Pembayaran</Text>
        <Text style={styles.headerSubtitle}>
          {pendingCount > 0 ? `${pendingCount} menunggu persetujuan · ` : ''}
          Total {bookings.length} pesanan
        </Text>
      </LinearGradient>

      <FlatList
        data={bookings}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContainer}
        ListEmptyComponent={<Text style={styles.emptyText}>Belum ada data pembayaran.</Text>}
      />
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
  headerSubtitle: { color: 'rgba(255,255,255,0.8)', fontSize: 13, marginTop: 4 },
  listContainer: { padding: 16, paddingBottom: 40 },
  card: {
    backgroundColor: COLORS.surface,
    padding: 16,
    borderRadius: RADIUS.md,
    marginBottom: 14,
    flexDirection: 'row',
    alignItems: 'flex-start',
    ...SHADOW.sm,
    borderWidth: 1,
    borderColor: COLORS.inkGhost,
  },
  cardApproved: {
    borderColor: COLORS.success + '50',
    backgroundColor: COLORS.surface,
  },
  cardInfo: { flex: 1, paddingRight: 8 },
  roomName: { fontSize: 16, fontWeight: '700', color: COLORS.ink, marginBottom: 4 },
  userName: { fontSize: 14, fontWeight: '600', color: COLORS.inkMid, marginBottom: 2 },
  userDetail: { fontSize: 12, color: COLORS.inkLight, marginBottom: 8 },
  bookingDate: { fontSize: 11, color: COLORS.inkGhost, marginBottom: 8 },
  statusTag: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: RADIUS.sm,
    marginBottom: 8,
  },
  statusText: { fontSize: 11, fontWeight: '700' },
  progressRow: {
    marginBottom: 8,
  },
  progressText: { fontSize: 12, color: COLORS.inkMid, fontWeight: '600' },
  actionCol: { justifyContent: 'flex-start', paddingTop: 4 },
  approveBtn: {
    backgroundColor: COLORS.primary,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: RADIUS.md,
    alignItems: 'center',
  },
  approveBtnText: { color: '#fff', fontSize: 12, fontWeight: '700', textAlign: 'center', lineHeight: 18 },
  emptyText: { textAlign: 'center', marginTop: 20, color: COLORS.inkLight },
  proofSection: {
    marginTop: 10,
    marginBottom: 10,
    padding: 10,
    backgroundColor: COLORS.canvas,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderColor: COLORS.gold + '60',
  },
  proofTitle: { fontSize: 11, fontWeight: '700', color: COLORS.inkMid, marginBottom: 6 },
  proofImg: { width: '100%', height: 140, borderRadius: RADIUS.sm, marginBottom: 8, backgroundColor: COLORS.inkGhost },
  proofNoteText: { fontSize: 12, color: COLORS.ink, fontStyle: 'italic' },
  historySection: {
    marginTop: 10,
    padding: 10,
    backgroundColor: COLORS.canvas,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderColor: COLORS.inkGhost,
  },
  historyTitle: { fontSize: 11, fontWeight: '700', color: COLORS.inkMid, marginBottom: 6 },
  historyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.inkGhost,
  },
  historyMonth: { fontSize: 12, color: COLORS.ink, flex: 1 },
  historyStatus: { fontSize: 12, fontWeight: '600' },
});
