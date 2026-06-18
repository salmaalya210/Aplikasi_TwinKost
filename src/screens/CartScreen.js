import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Image, Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../AppContext';
import { COLORS, TYPOGRAPHY, RADIUS, SHADOW } from '../constants/Theme';
import Header from '../components/Header';

export default function CartScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const { cart = [], removeFromCart } = useApp();
  const total = cart.reduce((s, i) => s + (i.price || 0), 0);

  const handleRemove = (id) => {
    Alert.alert('Hapus kamar?', 'Kamar akan dihapus dari keranjang.', [
      { text: 'Batal', style: 'cancel' },
      { text: 'Hapus', style: 'destructive', onPress: () => removeFromCart?.(id) },
    ]);
  };

  const getImg = (room) => {
    const img = Array.isArray(room.images) && room.images.length > 0 ? room.images[0] : (room.image || null);
    if (typeof img === 'number') return img;
    if (typeof img === 'string') return { uri: img };
    return { uri: '../../assets/foto_kamar_lt2.jpg' };
  };

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.canvas }}>
      <Header
        title="Keranjang"
        subtitle={`${cart.length} kamar dipilih`}
        onBack={() => navigation.goBack()}
      />

      {cart.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyGlyph}>🛒</Text>
          <Text style={styles.emptyTitle}>Keranjang kosong</Text>
          <Text style={styles.emptySub}>Pilih kamar dari halaman utama</Text>
          <TouchableOpacity
            style={styles.browseBtn}
            onPress={() => navigation.navigate('Home')}
          >
            <Text style={styles.browseBtnText}>Lihat Kamar</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          <ScrollView contentContainerStyle={styles.list}>
            {cart.map(room => (
              <View key={room.id} style={styles.card}>
                <Image source={getImg(room)} style={styles.roomImg} />
                <View style={styles.roomInfo}>
                  <Text style={styles.roomName}>{room.name || 'Kamar Kost'}</Text>
                  <Text style={styles.roomPrice}>
                    Rp {(room.price || 0).toLocaleString('id-ID')}
                    <Text style={styles.perMonth}>/bulan</Text>
                  </Text>
                  <View style={styles.floorBadge}>
                    <Text style={styles.floorBadgeText}>Lantai {room.floor || '1'}</Text>
                  </View>
                </View>
                <TouchableOpacity
                  onPress={() => handleRemove(room.id)}
                  style={styles.removeBtn}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <Text style={styles.removeIcon}>✕</Text>
                </TouchableOpacity>
              </View>
            ))}

            <View style={styles.infoBox}>
              <Text style={styles.infoText}>
                💡 Harga sudah termasuk fasilitas lengkap. Token listrik dibayar masing-masing penghuni.
              </Text>
            </View>
          </ScrollView>

          <View style={[styles.bottomBar, { paddingBottom: insets.bottom + 16 }]}>
            <View>
              <Text style={styles.totalLabel}>Total per bulan</Text>
              <Text style={styles.totalAmount}>Rp {total.toLocaleString('id-ID')}</Text>
            </View>
            <TouchableOpacity
              style={styles.checkoutBtn}
              onPress={() => navigation.navigate('Biodata', { isUserBaru: true })}
              activeOpacity={0.85}
            >
              <Text style={styles.checkoutText}>Lanjut Pesan →</Text>
            </TouchableOpacity>
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  empty: {
    flex: 1, justifyContent: 'center', alignItems: 'center', gap: 10, paddingBottom: 80,
  },
  emptyGlyph: { fontSize: 58 },
  emptyTitle: { ...TYPOGRAPHY.title, fontSize: 20, fontWeight: '700', color: COLORS.ink },
  emptySub:   { fontSize: 13, color: COLORS.inkLight },
  browseBtn: {
    marginTop: 6, backgroundColor: COLORS.primary,
    paddingHorizontal: 28, paddingVertical: 12, borderRadius: 12,
    ...SHADOW.sm,
  },
  browseBtnText: { color: '#fff', fontWeight: '700', fontSize: 14 },

  list: { padding: 20, gap: 14, paddingBottom: 16 },

  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 18, flexDirection: 'row',
    overflow: 'hidden', alignItems: 'center',
    ...SHADOW.sm,
  },
  roomImg:   { width: 90, height: 90 },
  roomInfo:  { flex: 1, padding: 14 },
  roomName:  { fontSize: 13, fontWeight: '700', color: COLORS.ink, marginBottom: 3 },
  roomPrice: { fontSize: 16, fontWeight: '700', color: COLORS.primary, marginBottom: 7 },
  perMonth:  { fontSize: 11, fontWeight: '400', color: COLORS.inkLight },
  floorBadge: {
    backgroundColor: COLORS.surfaceAlt,
    alignSelf: 'flex-start',
    paddingHorizontal: 8, paddingVertical: 3, borderRadius: 7,
  },
  floorBadgeText: { fontSize: 10, fontWeight: '700', color: COLORS.primary },
  removeBtn: { padding: 18 },
  removeIcon: { fontSize: 14, color: COLORS.inkLight, fontWeight: '600' },

  infoBox: {
    backgroundColor: '#FFFBEA', borderRadius: 14,
    padding: 14, borderLeftWidth: 3, borderLeftColor: COLORS.gold,
  },
  infoText: { fontSize: 12, color: '#7A5C00', lineHeight: 18 },

  bottomBar: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: COLORS.surface,
    paddingHorizontal: 20, paddingTop: 16,
    borderTopWidth: 1, borderTopColor: COLORS.inkGhost,
    ...SHADOW.lg,
  },
  totalLabel:  { fontSize: 12, color: COLORS.inkLight, fontWeight: '600', marginBottom: 2 },
  totalAmount: { fontSize: 22, fontWeight: '700', color: COLORS.primary },
  checkoutBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: 14, paddingVertical: 14, paddingHorizontal: 22,
    ...SHADOW.sm,
  },
  checkoutText: { color: '#fff', fontSize: 15, fontWeight: '700' },
});