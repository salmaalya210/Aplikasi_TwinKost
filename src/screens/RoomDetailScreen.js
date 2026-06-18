import React, { useState } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, ScrollView,
  Image, Dimensions, Alert, Modal,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../AppContext';
import { FACILITY_ICONS } from '../data/rooms';
import { COLORS, TYPOGRAPHY, RADIUS, SHADOW } from '../constants/Theme';

const { width } = Dimensions.get('window');

export default function RoomDetailScreen({ navigation, route }) {
  const { room } = route.params;
  const insets = useSafeAreaInsets();
  const { addToCart, cart, rooms } = useApp();
  const currentRoom = rooms?.find(r => r.id === room.id) || room;
  const [activeImg, setActiveImg] = useState(0);
  const [activeAreaInfo, setActiveAreaInfo] = useState(null);

  const resolveImageSource = (img) => {
    if (typeof img === 'number') return img;
    if (typeof img === 'string') return { uri: img };
    return { uri: '../../assets/foto_kamar_lt2.jpg' };
  };

  const inCart = !!cart.find(i => i.id === room.id);

  const handleAreaPress = (type) => {
    if (type.toLowerCase().includes('parkir')) {
      setActiveAreaInfo({
        title: '🚗 Area Parkiran Motor',
        description: 'Twin Kost menyediakan area parkir motor yang luas, aman, dan teduh dengan pelindung atap kanopi, serta dipantau kamera CCTV 24 jam untuk ketenangan Anda.',
        image: require('../../assets/foto_parkiran.jpg'),
        amenities: ['Kanopi Peneduh', 'Kapasitas 15 Motor', 'Akses Pagar Gembok'],
      });
    } else if (type.toLowerCase().includes('jemur') || type.toLowerCase().includes('halaman')) {
      setActiveAreaInfo({
        title: '👕 Area Jemuran & Halaman',
        description: 'Area jemuran yang lapang terletak di lantai dasar belakang, mendapatkan paparan sinar matahari langsung yang maksimal agar cucian Anda cepat kering.',
        image: require('../../assets/foto_halaman_jemur.jpg'),
        amenities: ['Sinar Matahari Melimpah', 'Bebas Lembab', 'Gantungan Baju Cukup', 'Suasana Asri'],
      });
    }
  };

  const handleAddToCart = () => {
    if (!currentRoom.available) return Alert.alert('Kamar penuh', 'Kamar ini sedang tidak tersedia.');
    if (inCart) return Alert.alert('Sudah di keranjang', 'Kamar ini sudah ada di keranjang kamu.');
    addToCart(currentRoom);
    Alert.alert('Berhasil ditambahkan', 'Kamar masuk ke keranjang.', [
      { text: 'Lihat Keranjang', onPress: () => navigation.navigate('Cart') },
      { text: 'Lanjut Pilih', style: 'cancel' },
    ]);
  };

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.canvas }}>
      <ScrollView showsVerticalScrollIndicator={false}>

        {/* ─── PHOTO CAROUSEL ─── */}
        <View style={styles.carousel}>
          <Image source={resolveImageSource(currentRoom.images[activeImg])} style={styles.mainPhoto} />

          {/* Gradient scrim */}
          <View style={styles.scrimTop} />
          <View style={styles.scrimBottom} />

          {/* Back */}
          <TouchableOpacity
            style={[styles.backBtn, { top: insets.top + 12 }]}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.backIcon}>←</Text>
          </TouchableOpacity>

          {/* Floor chip */}
          <View style={[styles.floorChip, { backgroundColor: currentRoom.floor === 1 ? COLORS.primary : COLORS.primaryDark }]}>
            <Text style={styles.floorChipText}>Lantai {currentRoom.floor}</Text>
          </View>

          {/* Thumbnails */}
          {currentRoom.images.length > 1 && (
            <View style={styles.thumbRow}>
              {currentRoom.images.map((img, i) => (
                <TouchableOpacity key={i} onPress={() => setActiveImg(i)} activeOpacity={0.85}>
                  <Image
                    source={resolveImageSource(img)}
                    style={[styles.thumb, i === activeImg && styles.thumbActive]}
                  />
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>

        {/* ─── CONTENT ─── */}
        <View style={styles.content}>

          {/* Title block */}
          <View style={styles.titleRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.roomName}>{currentRoom.name}</Text>
              <View style={styles.statusRow}>
                <View style={[styles.statusDot, { backgroundColor: currentRoom.available ? COLORS.success : COLORS.error }]} />
                <Text style={[styles.statusText, { color: currentRoom.available ? COLORS.success : COLORS.error }]}>
                  {currentRoom.available ? 'Tersedia' : 'Tidak Tersedia'}
                </Text>
              </View>
            </View>
            <View style={styles.priceBlock}>
              <Text style={styles.price}>Rp {currentRoom.price.toLocaleString('id-ID')}</Text>
              <Text style={styles.priceUnit}>/bulan</Text>
            </View>
          </View>

          {/* Divider */}
          <View style={styles.hairline} />

          {/* Description */}
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>DESKRIPSI</Text>
            <Text style={styles.desc}>{currentRoom.description}</Text>
          </View>

          {/* Facilities */}
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>FASILITAS KAMAR</Text>
            <View style={styles.facGrid}>
              {currentRoom.facilities.map(f => {
                const icon = FACILITY_ICONS[f] || '💡';
                return (
                  <View key={f} style={styles.facItem}>
                    <Text style={styles.facIcon}>{icon}</Text>
                    <Text style={styles.facText}>{f}</Text>
                  </View>
                );
              })}
            </View>
          </View>

          {/* Notes */}
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>CATATAN TAMBAHAN</Text>
            <View style={styles.noteBox}>
              <Text style={styles.noteText}>⚠️  {currentRoom.note}</Text>
            </View>
          </View>

          {/* Area Info */}
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>LOKASI & AREA SEKITAR</Text>
            <Text style={styles.locText}>
              Twin Kost berlokasi strategis di Pucangan, Kartasura. Dekat dengan berbagai fasilitas umum dan area kampus.
            </Text>
            {[
              { text: '📍 Lihat di Google Maps', pressable: true, route: 'Map' },
              { text: '🚗 Area Parkir Motor', pressable: true, action: 'parkir' },
              { text: '👕 Area Jemuran & Halaman', pressable: true, action: 'jemur' },
            ].map((a, i) => {
              const Wrapper = a.pressable ? TouchableOpacity : View;
              return (
                <Wrapper
                  key={i}
                  style={styles.areaRow}
                  onPress={() => {
                    if (a.route) navigation.navigate(a.route);
                    if (a.action) handleAreaPress(a.action);
                  }}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.areaText, a.pressable && { color: COLORS.primary, fontWeight: '600', textDecorationLine: 'underline' }]}>
                    {a.text}
                  </Text>
                </Wrapper>
              );
            })}
          </View>

        </View>
      </ScrollView>

      {/* Area Photo Modal */}
      <Modal
        visible={activeAreaInfo !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setActiveAreaInfo(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {activeAreaInfo && (
              <>
                <Image source={resolveImageSource(activeAreaInfo.image)} style={styles.modalImage} />
                <View style={styles.modalBody}>
                  <Text style={styles.modalTitle}>{activeAreaInfo.title}</Text>
                  <Text style={styles.modalDesc}>{activeAreaInfo.description}</Text>
                  
                  <Text style={styles.modalLabel}>Fasilitas Area:</Text>
                  <View style={styles.modalAmenities}>
                    {activeAreaInfo.amenities.map(a => (
                      <View key={a} style={styles.modalAmenityPill}>
                        <Text style={styles.modalAmenityText}>✓ {a}</Text>
                      </View>
                    ))}
                  </View>
                  
                  <TouchableOpacity
                    style={styles.modalCloseBtn}
                    onPress={() => setActiveAreaInfo(null)}
                  >
                    <Text style={styles.modalCloseText}>Tutup</Text>
                  </TouchableOpacity>
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>

      {/* ─── BOTTOM BAR ─── */}
      <View style={[styles.bottomBar, { paddingBottom: insets.bottom + 14 }]}>
        <View>
          <Text style={styles.bottomPrice}>Rp {currentRoom.price.toLocaleString('id-ID')}</Text>
          <Text style={styles.bottomUnit}>per bulan</Text>
        </View>
        <TouchableOpacity
          style={[
            styles.cartBtn,
            !currentRoom.available && styles.cartBtnDisabled,
            inCart && styles.cartBtnInCart,
          ]}
          onPress={handleAddToCart}
          activeOpacity={0.85}
        >
          <Text style={styles.cartBtnText}>
            {!currentRoom.available ? 'Tidak Tersedia' : inCart ? '✓ Di Keranjang' : '+ Tambah ke Keranjang'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  carousel: { height: 290, position: 'relative' },
  mainPhoto: { width: '100%', height: '100%' },
  scrimTop: {
    position: 'absolute', top: 0, left: 0, right: 0, height: 100,
    backgroundColor: 'transparent',
    background: 'linear-gradient(to bottom, rgba(0,0,0,0.4), transparent)',
  },
  scrimBottom: {
    position: 'absolute', bottom: 0, left: 0, right: 0, height: 80,
    backgroundColor: 'transparent',
  },
  backBtn: {
    position: 'absolute', left: 16,
    width: 38, height: 38, borderRadius: 19,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center', alignItems: 'center',
  },
  backIcon: { fontSize: 18, color: '#fff', fontWeight: '600', marginTop: -1 },
  floorChip: {
    position: 'absolute', top: 16, right: 16,
    paddingHorizontal: 11, paddingVertical: 5, borderRadius: 10,
  },
  floorChipText: { fontSize: 10, fontWeight: '800', color: '#fff', letterSpacing: 0.6 },
  thumbRow: {
    position: 'absolute', bottom: 14,
    alignSelf: 'center',
    flexDirection: 'row', gap: 7,
  },
  thumb: {
    width: 50, height: 38, borderRadius: 7,
    borderWidth: 2, borderColor: 'transparent', opacity: 0.75,
  },
  thumbActive: { borderColor: '#fff', opacity: 1 },

  content: { padding: 20, paddingBottom: 8 },

  titleRow: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'flex-start', marginBottom: 14,
  },
  roomName: {
    ...TYPOGRAPHY.title,
    fontSize: 20, fontWeight: '700',
    color: COLORS.ink, flex: 1, paddingRight: 12,
  },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 6 },
  statusDot: { width: 7, height: 7, borderRadius: 4 },
  statusText: { fontSize: 12, fontWeight: '600' },
  priceBlock: { alignItems: 'flex-end' },
  price: { fontSize: 22, fontWeight: '700', color: COLORS.primary },
  priceUnit: { fontSize: 11, color: COLORS.inkLight },

  hairline: { height: 1, backgroundColor: COLORS.inkGhost, marginBottom: 20 },

  section:      { marginBottom: 24 },
  sectionLabel: {
    fontSize: 10, fontWeight: '700', color: COLORS.inkLight,
    letterSpacing: 1.2, marginBottom: 12,
  },
  desc: { fontSize: 14, color: COLORS.inkMid, lineHeight: 22 },

  facGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  facItem: {
    width: '46%', flexDirection: 'row',
    alignItems: 'center', gap: 9,
    backgroundColor: COLORS.surfaceAlt,
    padding: 11, borderRadius: 12,
  },
  facIcon: { fontSize: 20 },
  facName: { fontSize: 12, fontWeight: '600', color: COLORS.primaryDark, flex: 1 },
  noteCard: {
    marginTop: 12,
    backgroundColor: '#FFFBEA',
    borderRadius: 10, padding: 11,
    borderLeftWidth: 3, borderLeftColor: COLORS.gold,
  },
  noteText: { fontSize: 12, color: '#7A5C00', fontWeight: '500' },

  locText:  { fontSize: 13, color: COLORS.inkMid, lineHeight: 21, marginBottom: 10 },
  mapLink:  { alignSelf: 'flex-start' },
  mapLinkText: { fontSize: 13, fontWeight: '700', color: COLORS.primary },

  areaRow:  { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 7 },
  areaIcon: { fontSize: 18 },
  areaText: { fontSize: 13, color: COLORS.inkMid },

  // BOTTOM BAR
  bottomBar: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: COLORS.surface,
    paddingHorizontal: 20, paddingTop: 14,
    borderTopWidth: 1, borderTopColor: COLORS.inkGhost,
    ...SHADOW.lg,
  },
  bottomPrice: { fontSize: 22, fontWeight: '700', color: COLORS.primary },
  bottomUnit:  { fontSize: 11, color: COLORS.inkLight },
  cartBtn: {
    backgroundColor: COLORS.primary,
    paddingVertical: 13, paddingHorizontal: 22,
    borderRadius: 14,
    ...SHADOW.sm,
  },
  cartBtnDisabled: { backgroundColor: COLORS.inkGhost },
  cartBtnInCart:   { backgroundColor: COLORS.success },
  cartBtnText: { color: '#fff', fontSize: 14, fontWeight: '700' },

  // MODAL PHOTO OVERLAY
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(26, 16, 23, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: COLORS.surface,
    borderRadius: 24,
    width: '100%',
    maxWidth: 340,
    overflow: 'hidden',
    ...SHADOW.lg,
  },
  modalImage: {
    width: '100%',
    height: 180,
  },
  modalBody: {
    padding: 20,
  },
  modalTitle: {
    ...TYPOGRAPHY.title,
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.ink,
    marginBottom: 8,
  },
  modalDesc: {
    fontSize: 13,
    color: COLORS.inkMid,
    lineHeight: 20,
    marginBottom: 14,
  },
  modalLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.primary,
    letterSpacing: 0.8,
    marginBottom: 8,
    textTransform: 'uppercase',
  },
  modalAmenities: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 20,
  },
  modalAmenityPill: {
    backgroundColor: COLORS.surfaceAlt,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 8,
  },
  modalAmenityText: {
    fontSize: 10,
    fontWeight: '600',
    color: COLORS.primaryDark,
  },
  modalCloseBtn: {
    backgroundColor: COLORS.primary,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    ...SHADOW.sm,
  },
  modalCloseText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '700',
  },
});