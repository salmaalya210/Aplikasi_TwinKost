import React, { useState } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, ScrollView, Alert, Platform,
} from 'react-native';
import { useApp } from '../AppContext';
import { COLORS, TYPOGRAPHY, SHADOW } from '../constants/Theme';
import Header from '../components/Header';

const STATUS_CONFIG = {
  pending:   { color: COLORS.warning,  bg: '#FFF8E1', label: 'Menunggu Verifikasi' },
  confirmed: { color: COLORS.success,  bg: '#E8F5EE', label: 'Dikonfirmasi' },
  approved:  { color: COLORS.success,  bg: '#E8F5EE', label: 'Aktif' },
  rejected:  { color: COLORS.error,    bg: '#FDECEA', label: 'Ditolak' },
};

export default function MyBookingScreen({ navigation }) {
  const { bookings, markMonthPaid, approveBooking, approveMonthPayment, user } = useApp();
  const [expandedId, setExpandedId] = useState(null);

  // Hanya tampilkan booking milik user yang sedang login
  const userBookings = bookings
    .filter(b => b.biodata?.email === user?.email)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  const showAlert = (title, message, buttons = []) => {
    if (Platform.OS === 'web') {
      alert(`${title}\n\n${message}`);
      if (buttons.length > 0) {
        const actionBtn = buttons.find(b => b.text !== 'Batal') || buttons[0];
        if (actionBtn && actionBtn.onPress) actionBtn.onPress();
      }
    } else {
      Alert.alert(title, message, buttons, { cancelable: false });
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.canvas }}>
      <Header
        title="Pesanan Saya"
        subtitle={`${userBookings.length} pesanan`}
        onBack={() => navigation.goBack()}
      />

      {userBookings.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyGlyph}>📋</Text>
          <Text style={styles.emptyTitle}>Belum ada pesanan</Text>
          <Text style={styles.emptySub}>Pilih kamar dan mulai pemesanan</Text>
          <TouchableOpacity style={styles.browseBtn} onPress={() => navigation.navigate('Home')}>
            <Text style={styles.browseBtnText}>Lihat Kamar</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.scroll}>
          {userBookings.map(booking => {
            const cfg = STATUS_CONFIG[booking.status] || STATUS_CONFIG.pending;
            const isOpen = expandedId === booking.id;
            const paidCount = booking.monthlyPayments?.filter(m => m.paid).length || 0;

            return (
              <View key={booking.id} style={styles.bookingCard}>
                {/* Card header */}
                <TouchableOpacity
                  style={styles.cardHeader}
                  onPress={() => setExpandedId(isOpen ? null : booking.id)}
                  activeOpacity={0.8}
                >
                  <View style={styles.headerLeft}>
                    <Text style={styles.bookingId}>#{booking.id.slice(-6).toUpperCase()}</Text>
                    <Text style={styles.bookingDate}>
                      {new Date(booking.createdAt).toLocaleDateString('id-ID', {
                        day: 'numeric', month: 'long', year: 'numeric',
                      })}
                    </Text>
                  </View>
                  <View style={styles.headerRight}>
                    <View style={[styles.statusBadge, { backgroundColor: cfg.bg }]}>
                      <Text style={[styles.statusText, { color: cfg.color }]}>{cfg.label}</Text>
                    </View>
                    <Text style={styles.chevron}>{isOpen ? '▲' : '▼'}</Text>
                  </View>
                </TouchableOpacity>

                {/* Card body */}
                <View style={styles.cardBody}>
                  {booking.rooms.map(r => (
                    <Text key={r.id} style={styles.roomLine}>
                      🏠  {r.name} · Rp {r.price.toLocaleString('id-ID')}/bln
                    </Text>
                  ))}
                  <View style={styles.metaRow}>
                    <Text style={styles.metaTotal}>
                      Total Rp {booking.total.toLocaleString('id-ID')}/bln
                    </Text>
                    <Text style={styles.metaMethod}>
                      {booking.method === 'qris' ? '📱 QRIS' : '💵 Tunai'}
                    </Text>
                  </View>
                  
                  {/* Admin Simulation Button for new bookings */}
                  {booking.status === 'pending' && (
                    <TouchableOpacity
                      style={styles.adminApproveBtn}
                      onPress={() => {
                        approveBooking(booking.id);
                        showAlert('Sukses', 'Simulasi: Booking disetujui admin dan status aktif!');
                      }}
                      activeOpacity={0.8}
                    >
                      <Text style={styles.adminApproveText}>🛠️ Setujui Pesanan (Simulasi Admin)</Text>
                    </TouchableOpacity>
                  )}
                </View>

                {/* Monthly payments */}
                {isOpen && (
                  <View style={styles.monthlySection}>
                    <View style={styles.monthlyHeader}>
                      <Text style={styles.monthlyTitle}>Pembayaran Bulanan</Text>
                      <Text style={styles.monthlyProgress}>
                        {paidCount}/{booking.monthlyPayments?.length || 0} lunas
                      </Text>
                    </View>
                    <View style={styles.monthGrid}>
                      {booking.monthlyPayments?.map((mp, idx) => {
                        const isPending = mp.pendingVerification;
                        return (
                          <TouchableOpacity
                            key={idx}
                            style={[
                              styles.monthCell,
                              mp.paid && styles.monthCellPaid,
                              isPending && styles.monthCellPending
                            ]}
                            onPress={() => {
                              if (mp.paid) {
                                showAlert('Sudah Lunas',
                                  `${mp.month} terbayar pada ${new Date(mp.paidDate).toLocaleDateString('id-ID')}`);
                              } else if (isPending) {
                                showAlert('Verifikasi Pembayaran', `Catatan User: "${mp.note || '-'}"\n\nApakah Anda ingin menyetujui bukti pembayaran untuk bulan ini?`, [
                                  { text: 'Batal', style: 'cancel' },
                                  {
                                    text: 'Setujui (Simulasi Admin)',
                                    onPress: () => {
                                      approveMonthPayment(booking.id, idx);
                                      showAlert('Sukses', 'Simulasi: Pembayaran bulan ini telah disetujui admin!');
                                    }
                                  }
                                ]);
                              } else {
                                showAlert('Tandai Lunas?', `${mp.month}`, [
                                  { text: 'Batal', style: 'cancel' },
                                  { text: 'Lunas', onPress: () => markMonthPaid(booking.id, idx) },
                                ]);
                              }
                            }}
                          >
                            <Text style={[
                              styles.monthMark,
                              mp.paid && styles.monthMarkPaid,
                              isPending && styles.monthMarkPending
                            ]}>
                              {mp.paid ? '✓' : isPending ? '⏳' : '○'}
                            </Text>
                            <Text style={[
                              styles.monthName,
                              mp.paid && styles.monthNamePaid,
                              isPending && styles.monthNamePending
                            ]} numberOfLines={2}>
                              {mp.month}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                    <Text style={styles.monthHint}>
                      Tap bulan untuk melihat status atau tandai lunas (simulasi).
                    </Text>
                  </View>
                )}
              </View>
            );
          })}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  empty: {
    flex: 1, justifyContent: 'center', alignItems: 'center', gap: 10, paddingBottom: 80,
  },
  emptyGlyph: { fontSize: 56 },
  emptyTitle: { ...TYPOGRAPHY.title, fontSize: 20, fontWeight: '700', color: COLORS.ink },
  emptySub:   { fontSize: 13, color: COLORS.inkLight },
  browseBtn: {
    marginTop: 6, backgroundColor: COLORS.primary,
    paddingHorizontal: 28, paddingVertical: 12, borderRadius: 12,
    ...SHADOW.sm,
  },
  browseBtnText: { color: '#fff', fontWeight: '700', fontSize: 14 },

  scroll: { padding: 20, gap: 16, paddingBottom: 48 },

  bookingCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 20, overflow: 'hidden',
    ...SHADOW.sm,
  },
  cardHeader: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'flex-start', padding: 16,
    backgroundColor: COLORS.surfaceAlt,
    borderBottomWidth: 1, borderBottomColor: COLORS.blush,
  },
  headerLeft: {},
  bookingId: {
    ...TYPOGRAPHY.title,
    fontSize: 14, fontWeight: '700', color: COLORS.primaryDark,
  },
  bookingDate: { fontSize: 11, color: COLORS.inkLight, marginTop: 2 },
  headerRight: { alignItems: 'flex-end', gap: 6 },
  statusBadge: { paddingHorizontal: 9, paddingVertical: 4, borderRadius: 8 },
  statusText:  { fontSize: 10, fontWeight: '700' },
  chevron:     { fontSize: 11, color: COLORS.inkLight },

  cardBody: {
    padding: 16,
    borderBottomWidth: 1, borderBottomColor: COLORS.inkGhost,
  },
  roomLine: { fontSize: 13, color: COLORS.inkMid, marginBottom: 4 },
  metaRow:  { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 },
  metaTotal:  { fontSize: 14, fontWeight: '700', color: COLORS.primary },
  metaMethod: { fontSize: 12, color: COLORS.inkLight },

  monthlySection: { padding: 16 },
  monthlyHeader: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', marginBottom: 12,
  },
  monthlyTitle: {
    ...TYPOGRAPHY.title,
    fontSize: 13, fontWeight: '700', color: COLORS.ink,
  },
  monthlyProgress: { fontSize: 11, color: COLORS.inkLight, fontWeight: '600' },

  monthGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  monthCell: {
    width: '22%', alignItems: 'center', paddingVertical: 8,
    borderRadius: 10, borderWidth: 1.5, borderColor: COLORS.inkGhost,
    backgroundColor: COLORS.canvas,
  },
  monthCellPaid: { backgroundColor: '#E8F5EE', borderColor: COLORS.success },
  monthCellPending: { backgroundColor: '#FFF8E1', borderColor: COLORS.warning },
  monthMark:    { fontSize: 14, color: COLORS.inkLight, marginBottom: 3, fontWeight: '700' },
  monthMarkPaid: { color: COLORS.success },
  monthMarkPending: { color: COLORS.warning },
  monthName:    { fontSize: 9, color: COLORS.inkLight, textAlign: 'center', fontWeight: '500' },
  monthNamePaid:{ color: COLORS.success },
  monthNamePending:{ color: COLORS.warning },
  monthHint: { marginTop: 10, fontSize: 10, color: COLORS.inkGhost, textAlign: 'center' },

  adminApproveBtn: {
    marginTop: 14,
    backgroundColor: '#FFE0B2',
    borderWidth: 1.5,
    borderColor: COLORS.warning,
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  adminApproveText: {
    color: '#E65100',
    fontSize: 12,
    fontWeight: '700',
  },
});