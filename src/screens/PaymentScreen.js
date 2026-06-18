import React, { useState } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  ScrollView, Image,
} from 'react-native';
import { useApp } from '../AppContext';
import { KOST_INFO } from '../data/rooms';
import { COLORS, TYPOGRAPHY, RADIUS, SHADOW } from '../constants/Theme';
import Header from '../components/Header';

export default function PaymentScreen({ navigation, route }) {
  const { user, bookings } = useApp();
  const [method, setMethod] = useState('qris');

  const isUserBaru = !!(route.params?.cart && route.params?.biodata);

  let displayTotal = 0, displaySub = '', passBiodata, passCart = [];

  if (isUserBaru) {
    const { cart, biodata } = route.params;
    displayTotal = cart.reduce((s, r) => s + r.price, 0);
    displaySub   = `untuk ${cart.length} kamar · per bulan`;
    passBiodata  = biodata;
    passCart     = cart;
  } else {
    const activeBooking = bookings.find(b => b.status === 'approved' || b.status === 'active');
    displayTotal = activeBooking?.rooms?.[0]?.price || 600000;
    displaySub   = 'Tagihan rutin bulanan';
    passBiodata  = { name: user?.name, email: user?.email, phone: user?.phone };
  }

  const METHODS = [
    { key: 'qris', icon: '📱', label: 'QRIS',  sub: 'Scan QR Code' },
    { key: 'cash', icon: '💵', label: 'Tunai', sub: 'Bayar langsung' },
  ];

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.canvas }}>
      <Header
        title="Pembayaran"
        subtitle={isUserBaru ? 'Langkah 2 dari 2' : 'Tagihan Rutin'}
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={styles.scroll}>

        {/* Total pill */}
        <View style={styles.totalCard}>
          <Text style={styles.totalEyebrow}>TOTAL PEMBAYARAN</Text>
          <Text style={styles.totalAmount}>Rp {displayTotal.toLocaleString('id-ID')}</Text>
          <Text style={styles.totalSub}>{displaySub}</Text>
        </View>

        {/* Method selector */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>PILIH METODE</Text>
          <View style={styles.methodRow}>
            {METHODS.map(m => (
              <TouchableOpacity
                key={m.key}
                style={[styles.methodCard, method === m.key && styles.methodCardActive]}
                onPress={() => setMethod(m.key)}
                activeOpacity={0.8}
              >
                <Text style={styles.methodIcon}>{m.icon}</Text>
                <Text style={[styles.methodLabel, method === m.key && styles.methodLabelActive]}>
                  {m.label}
                </Text>
                <Text style={[styles.methodSub, method === m.key && styles.methodSubActive]}>
                  {m.sub}
                </Text>
                {method === m.key && (
                  <View style={styles.checkMark}>
                    <Text style={styles.checkMarkText}>✓</Text>
                  </View>
                )}
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* QRIS Detail */}
        {method === 'qris' && (
          <View style={styles.infoCard}>
            <Text style={styles.infoCardTitle}>Scan QR berikut untuk membayar</Text>
            <View style={styles.qrisBox}>
              <Image
                source={KOST_INFO.qrisImage}
                style={styles.qrisImg}
                resizeMode="contain"
              />
            </View>
            {[
              { k: 'Nama', v: KOST_INFO.bankHolder },
              { k: 'Bank', v: `${KOST_INFO.bankName} · ${KOST_INFO.bankAccount}` },
              { k: 'Jumlah', v: `Rp ${displayTotal.toLocaleString('id-ID')}`, highlight: true },
            ].map(row => (
              <View key={row.k} style={styles.detailRow}>
                <Text style={styles.detailKey}>{row.k}</Text>
                <Text style={[styles.detailVal, row.highlight && styles.detailValHighlight]}>
                  {row.v}
                </Text>
              </View>
            ))}
            <View style={styles.warningBox}>
              <Text style={styles.warningText}>
                ⚠️  Pastikan nominal transfer TEPAT. Verifikasi manual oleh pengelola dalam 1×24 jam.
              </Text>
            </View>
          </View>
        )}

        {/* Cash Detail */}
        {method === 'cash' && (
          <View style={styles.infoCard}>
            <Text style={styles.infoCardTitle}>Langkah pembayaran tunai</Text>
            {[
              '1.  Hubungi pengelola kost',
              '2.  Sebutkan nama dan nomor kamar',
              '3.  Bayar langsung kepada pengelola',
              '4.  Minta kwitansi untuk bukti bayar',
            ].map(s => (
              <Text key={s} style={styles.cashStep}>{s}</Text>
            ))}
            <View style={styles.detailRow}>
              <Text style={styles.detailKey}>📞 Telepon</Text>
              <Text style={styles.detailVal}>{KOST_INFO.phone}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailKey}>✉️  Email</Text>
              <Text style={styles.detailVal}>{KOST_INFO.email}</Text>
            </View>
          </View>
        )}

        {/* Email notice */}
        <View style={styles.noticeCard}>
          <Text style={styles.noticeText}>
            Setelah dikonfirmasi admin, status pembayaran akan diperbarui ke{' '}
            <Text style={styles.noticeEmail}>{passBiodata?.email || user?.email}</Text>
          </Text>
        </View>

        <TouchableOpacity
          style={styles.nextBtn}
          onPress={() => navigation.navigate('PaymentProof', {
            biodata: passBiodata,
            cart: passCart,
            method,
            total: displayTotal,
            isUserBaru,
          })}
          activeOpacity={0.85}
        >
          <Text style={styles.nextBtnText}>Lanjut Upload Bukti →</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: 20, gap: 16, paddingBottom: 48 },

  totalCard: {
    backgroundColor: COLORS.primary,
    borderRadius: 20, padding: 26, alignItems: 'center',
    ...SHADOW.md,
  },
  totalEyebrow: {
    fontSize: 10, fontWeight: '700', color: 'rgba(255,255,255,0.6)',
    letterSpacing: 1.5, marginBottom: 6,
  },
  totalAmount: {
    ...TYPOGRAPHY.display,
    fontSize: 36, fontWeight: '700', color: '#fff', letterSpacing: -1,
  },
  totalSub: { fontSize: 12, color: 'rgba(255,255,255,0.65)', marginTop: 4 },

  section:      { gap: 10 },
  sectionLabel: {
    fontSize: 10, fontWeight: '700', color: COLORS.inkLight, letterSpacing: 1.2,
  },
  methodRow: { flexDirection: 'row', gap: 12 },
  methodCard: {
    flex: 1, padding: 16, borderRadius: 16,
    borderWidth: 2, borderColor: COLORS.inkGhost,
    backgroundColor: COLORS.surface,
    alignItems: 'center', position: 'relative',
  },
  methodCardActive:  { borderColor: COLORS.primary, backgroundColor: COLORS.surfaceAlt },
  methodIcon:       { fontSize: 28, marginBottom: 6 },
  methodLabel:      { fontSize: 14, fontWeight: '700', color: COLORS.ink },
  methodLabelActive:{ color: COLORS.primary },
  methodSub:        { fontSize: 11, color: COLORS.inkLight, marginTop: 2 },
  methodSubActive:  { color: COLORS.primaryDark },
  checkMark: {
    position: 'absolute', top: 8, right: 8,
    width: 18, height: 18, borderRadius: 9,
    backgroundColor: COLORS.primary,
    justifyContent: 'center', alignItems: 'center',
  },
  checkMarkText: { fontSize: 9, fontWeight: '800', color: '#fff' },

  infoCard: {
    backgroundColor: COLORS.surface, borderRadius: 18, padding: 18,
    ...SHADOW.sm,
  },
  infoCardTitle: {
    ...TYPOGRAPHY.title,
    fontSize: 14, fontWeight: '700',
    color: COLORS.ink, marginBottom: 16,
  },
  qrisBox: {
    alignItems: 'center', backgroundColor: COLORS.canvas,
    borderRadius: 14, padding: 16, marginBottom: 16,
  },
  qrisImg: { width: 170, height: 170 },

  detailRow: {
    flexDirection: 'row', justifyContent: 'space-between',
    paddingVertical: 9, borderBottomWidth: 1, borderBottomColor: COLORS.inkGhost,
  },
  detailKey:           { fontSize: 13, color: COLORS.inkLight },
  detailVal:           { fontSize: 13, color: COLORS.ink, fontWeight: '600' },
  detailValHighlight:  { color: COLORS.primary, fontWeight: '700' },

  warningBox: {
    marginTop: 14, backgroundColor: '#FFFBEA',
    borderRadius: 10, padding: 12,
    borderLeftWidth: 3, borderLeftColor: COLORS.gold,
  },
  warningText: { fontSize: 12, color: '#7A5C00', lineHeight: 18 },

  cashStep: { fontSize: 13, color: COLORS.inkMid, lineHeight: 24 },

  noticeCard: {
    backgroundColor: '#F0FAF5', borderRadius: 14,
    padding: 14, borderLeftWidth: 3, borderLeftColor: COLORS.success,
  },
  noticeText:  { fontSize: 12, color: '#1B5E3B', lineHeight: 18 },
  noticeEmail: { fontWeight: '700', color: COLORS.primary },

  nextBtn: {
    backgroundColor: COLORS.primary, borderRadius: 14,
    paddingVertical: 16, alignItems: 'center',
    ...SHADOW.sm,
  },
  nextBtnText: { color: '#fff', fontSize: 15, fontWeight: '700' },
});