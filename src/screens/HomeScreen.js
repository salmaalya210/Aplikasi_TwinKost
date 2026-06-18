import React, { useState } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  ScrollView, Image, Dimensions, Modal,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useApp } from '../AppContext';
import { KOST_INFO } from '../data/rooms';
import { COLORS, TYPOGRAPHY, RADIUS, SHADOW, SPACING } from '../constants/Theme';
import TwinkleStars from '../components/TwinkleStars';

const { width } = Dimensions.get('window');
const CARD_W = width - 48;

export default function HomeScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const { user, cart = [], activeRoom, rooms = [] } = useApp();
  const [activeFloor, setActiveFloor] = useState(0);
  const [activeAreaInfo, setActiveAreaInfo] = useState(null);

  const availableCount = rooms.filter(r => r.available).length;
  const filtered = activeFloor === 0 ? rooms : rooms.filter(r => r.floor === activeFloor);

  const firstName = user?.name?.split(' ')[0] || 'Penghuni';

  const resolveImageSource = (img) => {
    if (typeof img === 'number') return img;
    if (typeof img === 'string') return { uri: img };
    return { uri: 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=400&q=80' };
  };

  const handlePerkPress = (type) => {
    if (type === 'Parkir') {
      setActiveAreaInfo({
        title: '🚗 Area Parkiran Motor',
        description: 'Twin Kost menyediakan area parkir motor yang luas, aman, dan teduh dengan pelindung atap kanopi, serta dipantau kamera CCTV 24 jam untuk ketenangan Anda.',
        image: require('../../assets/foto_parkiran.jpg'),
        amenities: ['CCTV 24 Jam', 'Kanopi Peneduh', 'Kapasitas 15 Motor', 'Akses Pagar Gembok'],
      });
    } else if (type === 'Jemur') {
      setActiveAreaInfo({
        title: '👕 Area Jemuran Bersama',
        description: 'Area jemuran yang lapang terletak di lantai 2 belakang, mendapatkan paparan sinar matahari langsung yang maksimal agar cucian Anda cepat kering dan segar.',
        image: require('../../assets/foto_halaman_jemur.jpg'),
        amenities: ['Sinar Matahari Melimpah', 'Bebas Lembab', 'Gantungan Baju Cukup', 'Lantai 2 Terbuka'],
      });
    } else if (type === 'Teras') {
      setActiveAreaInfo({
        title: '🏡 Teras Depan & Halaman',
        description: 'Area teras luar yang bersih, asri, dan teduh di lantai dasar kost. Nyaman untuk bersantai, bercengkerama, maupun menerima tamu.',
        image: require('../../assets/foto_halaman_jemur.jpg'),
        amenities: ['Suasana Asri', 'Teduh & Luas', 'Dekat Pepohonan Hijau', 'Nyaman Bersantai'],
      });
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.canvas }}>
      <ScrollView showsVerticalScrollIndicator={false}>

        {/* ─── HERO HEADER ─── */}
        <LinearGradient
          colors={[COLORS.gradientStart, COLORS.gradientMid, COLORS.gradientEnd]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.header, { paddingTop: insets.top + 16 }]}
        >
          <TwinkleStars height={240} />

          {/* Top bar */}
          <View style={styles.topBar}>
            <View>
              <Text style={styles.greeting}>Halo, {firstName} 👋</Text>
              <Text style={styles.kostAddress} numberOfLines={1}>📍 {KOST_INFO.address}</Text>
            </View>
            <View style={styles.headerActions}>
              <TouchableOpacity onPress={() => navigation.navigate('Cart')} style={styles.iconBtn}>
                <Text style={styles.iconBtnText}>🛒</Text>
                {cart.length > 0 && (
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>{cart.length}</Text>
                  </View>
                )}
              </TouchableOpacity>
              <TouchableOpacity onPress={() => navigation.navigate('Profil')} style={styles.iconBtn}>
                <Text style={styles.iconBtnText}>👤</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Brand block */}
          <View style={styles.brandBlock}>
            <Text style={styles.brandName}>Twin Kost</Text>
            <View style={styles.availPill}>
              <View style={styles.availDot} />
              <Text style={styles.availPillText}>{availableCount} kamar tersedia</Text>
            </View>
          </View>

          {/* Quick perks */}
          <View style={styles.perksRow}>
            {[
              { icon: '🚗', text: 'Parkir', pressable: true },
              { icon: '👔', text: 'Jemur', pressable: true },
              { icon: '🏡', text: 'Teras', pressable: true },
            ].map(p => {
              const ItemWrapper = p.pressable ? TouchableOpacity : View;
              return (
                <ItemWrapper
                  key={p.text}
                  style={styles.perkItem}
                  onPress={p.pressable ? () => handlePerkPress(p.text) : undefined}
                  activeOpacity={p.pressable ? 0.8 : 1}
                >
                  <Text style={styles.perkIcon}>{p.icon}</Text>
                  <Text style={styles.perkText}>{p.text}</Text>
                </ItemWrapper>
              );
            })}
          </View>
        </LinearGradient>

        {/* ─── QUICK ACTIONS ─── */}
        <View style={styles.actionsRow}>
          <TouchableOpacity style={styles.actionCard} onPress={() => navigation.navigate('Map')} activeOpacity={0.85}>
            <Text style={styles.actionIcon}>🗺️</Text>
            <Text style={styles.actionLabel}>Lokasi</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionCard} onPress={() => navigation.navigate('MyBooking')} activeOpacity={0.85}>
            <Text style={styles.actionIcon}>📋</Text>
            <Text style={styles.actionLabel}>Pesanan</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionCard} onPress={() => navigation.navigate('Cart')} activeOpacity={0.85}>
            <Text style={styles.actionIcon}>🛒</Text>
            <Text style={styles.actionLabel}>Keranjang</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionCard} onPress={() => navigation.navigate('Profil')} activeOpacity={0.85}>
            <Text style={styles.actionIcon}>👤</Text>
            <Text style={styles.actionLabel}>Profil</Text>
          </TouchableOpacity>
        </View>

        {/* ─── STATUS BANNER ─── */}
        {activeRoom ? (
          <View style={styles.activeBanner}>
            <View style={styles.activeBannerDot} />
            <View style={{ flex: 1 }}>
              <Text style={styles.activeBannerTitle}>Sewa Aktif · {activeRoom.name}</Text>
              <Text style={styles.activeBannerSub}>Bayar tagihan sebelum tanggal 5</Text>
            </View>
            <TouchableOpacity
              style={styles.activeBannerBtn}
              onPress={() => navigation.navigate('Payment', { isUserBaru: false, totalAmount: activeRoom.price })}
            >
              <Text style={styles.activeBannerBtnText}>Bayar</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.infoBanner}>
            <Text style={styles.infoBannerText}>
              Belum punya kamar? Pilih dari daftar di bawah dan mulai pemesanan.
            </Text>
          </View>
        )}

        {/* ─── ROOM LISTING ─── */}
        <View style={styles.listSection}>
          {/* Section header */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Pilih Kamar</Text>
            <View style={styles.filterRow}>
              {[{ val: 0, label: 'Semua' }, { val: 1, label: 'Lantai 1' }, { val: 2, label: 'Lantai 2' }].map(f => (
                <TouchableOpacity
                  key={f.val}
                  style={[styles.filterChip, activeFloor === f.val && styles.filterChipActive]}
                  onPress={() => setActiveFloor(f.val)}
                >
                  <Text style={[styles.filterChipText, activeFloor === f.val && styles.filterChipTextActive]}>
                    {f.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Room cards */}
          <View style={styles.roomList}>
            {filtered.map(room => (
              <TouchableOpacity
                key={room.id}
                style={styles.roomCard}
                onPress={() => navigation.navigate('RoomDetail', { room })}
                activeOpacity={0.9}
              >
                <View style={styles.roomImgWrap}>
                  <Image source={resolveImageSource(room.images[0])} style={styles.roomImg} />
                  {!room.available && (
                    <View style={styles.roomOverlay}>
                      <Text style={styles.roomOverlayText}>PENUH</Text>
                    </View>
                  )}
                  <View style={[styles.floorTag, { backgroundColor: room.floor === 1 ? COLORS.primary : COLORS.primaryDark }]}>
                    <Text style={styles.floorTagText}>Lt. {room.floor}</Text>
                  </View>
                </View>
                <View style={styles.roomBody}>
                  <View style={styles.roomTopRow}>
                    <Text style={styles.roomName}>{room.name}</Text>
                    <View style={[styles.availTag, { backgroundColor: room.available ? '#E8F5EE' : '#FDECEA' }]}>
                      <Text style={[styles.availTagText, { color: room.available ? COLORS.success : COLORS.error }]}>
                        {room.available ? 'Tersedia' : 'Penuh'}
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.roomPrice}>
                    Rp {room.price.toLocaleString('id-ID')}
                    <Text style={styles.roomPriceUnit}> /bulan</Text>
                  </Text>
                  <View style={styles.facilityRow}>
                    {room.facilities.slice(0, 3).map(f => (
                      <View key={f} style={styles.facilityPill}>
                        <Text style={styles.facilityPillText}>{f}</Text>
                      </View>
                    ))}
                    {room.facilities.length > 3 && (
                      <View style={styles.facilityPill}>
                        <Text style={styles.facilityPillText}>+{room.facilities.length - 3}</Text>
                      </View>
                    )}
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* ─── COMMUNITY BOARD ─── */}
        <View style={styles.communitySection}>
          <Text style={styles.communityTitle}>📣 Info Penghuni & Rating Kost</Text>
          
          {/* Average Rating Board */}
          <View style={styles.ratingCard}>
            <View style={styles.ratingLeft}>
              <Text style={styles.ratingBigNumber}>4.9</Text>
              <View style={styles.starsRow}>
                <Text style={styles.starsText}>⭐⭐⭐⭐⭐</Text>
              </View>
              <Text style={styles.ratingCount}>45 ulasan penyewa</Text>
            </View>
            <View style={styles.ratingRight}>
              <Text style={styles.ratingPromo}>Twin Kost mendapat ulasan sangat baik untuk kebersihan, ketenangan, dan kelancaran pembayaran bulanan.</Text>
            </View>
          </View>

          {/* Social Updates List */}
          <View style={styles.feedCard}>
            <Text style={styles.feedHeader}>Aktivitas Terbaru Kost</Text>
            {[
              { time: '10 mnt yang lalu', emoji: '🚗', text: 'Rian (Kamar 04) memarkirkan motor vario merahnya di area parkir depan.' },
              { time: '2 jam yang lalu', emoji: '⭐', text: 'Putri (Kamar 02) memberikan bintang 5: "Kamar sejuk dan jemurannya luas sekali!"' },
              { time: '1 hari yang lalu', emoji: '💧', text: 'Sistem: Air tandon kost dibersihkan secara berkala oleh pengelola.' },
              { time: '2 hari yang lalu', emoji: '🧼', text: 'Admin: Area jemuran lantai 2 disapu bersih, jemuran Anda aman.' },
            ].map((feed, i) => (
              <View key={i} style={[styles.feedItem, i < 3 && styles.feedItemDivider]}>
                <View style={styles.feedIconWrap}>
                  <Text style={styles.feedIcon}>{feed.emoji}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.feedText}>{feed.text}</Text>
                  <Text style={styles.feedTime}>{feed.time}</Text>
                </View>
              </View>
            ))}
          </View>
        </View>

        {/* ─── CONTACT FOOTER ─── */}
        <View style={styles.contactCard}>
          <Text style={styles.contactTitle}>Hubungi Kami</Text>
          <Text style={styles.contactLine}>✉️  {KOST_INFO.email}</Text>
          <Text style={styles.contactLine}>📞  {KOST_INFO.phone}</Text>
        </View>

        <View style={{ height: 32 }} />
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
    </View>
  );
}

const styles = StyleSheet.create({
  // HEADER
  header: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 20, paddingBottom: 28,
    borderBottomLeftRadius: 28, borderBottomRightRadius: 28,
    overflow: 'hidden',
  },
  orb1: {
    position: 'absolute', width: 220, height: 220, borderRadius: 110,
    backgroundColor: 'rgba(255,255,255,0.06)', top: -70, right: -60,
  },
  orb2: {
    position: 'absolute', width: 140, height: 140, borderRadius: 70,
    backgroundColor: 'rgba(255,255,255,0.04)', top: 50, right: 50,
  },
  orb3: {
    position: 'absolute', width: 100, height: 100, borderRadius: 50,
    backgroundColor: 'rgba(255,255,255,0.05)', bottom: -20, left: 30,
  },
  topBar: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'flex-start', marginBottom: 20,
  },
  greeting: {
    ...TYPOGRAPHY.title,
    fontSize: 20, fontWeight: '700', color: '#fff',
  },
  kostAddress: { fontSize: 11, color: 'rgba(255,255,255,0.7)', marginTop: 3, maxWidth: 200 },
  headerActions: { flexDirection: 'row', gap: 8 },
  iconBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.18)',
    justifyContent: 'center', alignItems: 'center',
  },
  iconBtnText: { fontSize: 18 },
  badge: {
    position: 'absolute', top: -3, right: -3,
    width: 17, height: 17, borderRadius: 9,
    backgroundColor: COLORS.gold,
    justifyContent: 'center', alignItems: 'center',
  },
  badgeText: { fontSize: 9, fontWeight: '800', color: '#fff' },

  brandBlock: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 20 },
  brandName: {
    ...TYPOGRAPHY.display,
    fontSize: 32, fontWeight: '700', color: '#fff',
  },
  availPill: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    backgroundColor: 'rgba(255,255,255,0.15)',
    paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20,
  },
  availDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#A8E6C3' },
  availPillText: { fontSize: 11, fontWeight: '600', color: 'rgba(255,255,255,0.9)' },

  perksRow: { flexDirection: 'row', gap: 8 },
  perkItem: {
    flex: 1, alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: 12, paddingVertical: 10,
  },
  perkIcon: { fontSize: 18 },
  perkText: { fontSize: 10, color: 'rgba(255,255,255,0.85)', fontWeight: '600', marginTop: 4 },

  // QUICK ACTIONS
  actionsRow: {
    flexDirection: 'row', gap: 10,
    paddingHorizontal: 20, marginTop: 18, marginBottom: 4,
  },
  actionCard: {
    flex: 1, alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 16, paddingVertical: 14,
    ...SHADOW.sm,
  },
  actionIcon:  { fontSize: 22, marginBottom: 4 },
  actionLabel: { fontSize: 10, fontWeight: '700', color: COLORS.inkMid, letterSpacing: 0.2 },

  // BANNERS
  activeBanner: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#EEF7FF', borderRadius: 16,
    marginHorizontal: 20, marginTop: 16, padding: 14,
    borderWidth: 1, borderColor: '#B3D4F0', gap: 10,
  },
  activeBannerDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#2196F3' },
  activeBannerTitle: { fontSize: 13, fontWeight: '700', color: '#1565C0' },
  activeBannerSub:   { fontSize: 11, color: '#1976D2', marginTop: 2 },
  activeBannerBtn: {
    backgroundColor: '#1565C0', paddingHorizontal: 14,
    paddingVertical: 8, borderRadius: 10,
  },
  activeBannerBtnText: { color: '#fff', fontSize: 12, fontWeight: '700' },

  infoBanner: {
    backgroundColor: COLORS.surfaceAlt,
    marginHorizontal: 20, marginTop: 16,
    borderRadius: 14, padding: 14,
    borderWidth: 1, borderColor: COLORS.blush,
  },
  infoBannerText: { fontSize: 12, color: COLORS.primary, lineHeight: 18 },

  // ROOM LIST
  listSection: { paddingHorizontal: 20, marginTop: 20 },
  sectionHeader: { marginBottom: 14 },
  sectionTitle: {
    ...TYPOGRAPHY.title,
    fontSize: 22, fontWeight: '700',
    color: COLORS.ink, marginBottom: 12,
  },
  filterRow: { flexDirection: 'row', gap: 8 },
  filterChip: {
    paddingHorizontal: 16, paddingVertical: 7,
    borderRadius: 20, borderWidth: 1.5,
    borderColor: COLORS.inkGhost,
    backgroundColor: COLORS.surface,
  },
  filterChipActive:     { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  filterChipText:       { fontSize: 12, fontWeight: '600', color: COLORS.inkMid },
  filterChipTextActive: { color: '#fff' },

  roomList: { gap: 16 },
  roomCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 20, overflow: 'hidden',
    ...SHADOW.md,
  },
  roomImgWrap: { height: 190, position: 'relative' },
  roomImg:     { width: '100%', height: '100%' },
  roomOverlay: {
    position: 'absolute', inset: 0,
    backgroundColor: 'rgba(0,0,0,0.52)',
    justifyContent: 'center', alignItems: 'center',
  },
  roomOverlayText: {
    fontSize: 16, fontWeight: '800', color: '#fff',
    letterSpacing: 3,
  },
  floorTag: {
    position: 'absolute', top: 14, left: 14,
    paddingHorizontal: 10, paddingVertical: 4,
    borderRadius: 8,
  },
  floorTagText: { fontSize: 10, fontWeight: '800', color: '#fff', letterSpacing: 0.5 },

  roomBody:    { padding: 16 },
  roomTopRow:  { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 4 },
  roomName:    { fontSize: 15, fontWeight: '700', color: COLORS.ink, flex: 1, paddingRight: 8 },
  availTag:    { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  availTagText:{ fontSize: 10, fontWeight: '700' },

  roomPrice:     { fontSize: 20, fontWeight: '700', color: COLORS.primary, marginBottom: 10 },
  roomPriceUnit: { fontSize: 12, fontWeight: '400', color: COLORS.inkLight },

  facilityRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  facilityPill: {
    backgroundColor: COLORS.surfaceAlt,
    paddingHorizontal: 9, paddingVertical: 4, borderRadius: 8,
  },
  facilityPillText: { fontSize: 10, fontWeight: '600', color: COLORS.primary },

  // CONTACT
  contactCard: {
    margin: 20, marginTop: 12,
    backgroundColor: COLORS.surface,
    borderRadius: 20, padding: 22,
    ...SHADOW.sm,
  },
  contactTitle: {
    ...TYPOGRAPHY.title,
    fontSize: 15, fontWeight: '700',
    color: COLORS.ink, marginBottom: 12,
  },
  contactLine: { fontSize: 13, color: COLORS.inkMid, marginBottom: 5, lineHeight: 20 },

  // COMMUNITY BOARD
  communitySection: {
    paddingHorizontal: 20,
    marginTop: 24,
    marginBottom: 8,
  },
  communityTitle: {
    ...TYPOGRAPHY.title,
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.ink,
    marginBottom: 14,
  },
  ratingCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
    ...SHADOW.sm,
  },
  ratingLeft: {
    alignItems: 'center',
    paddingRight: 16,
    borderRightWidth: 1,
    borderRightColor: COLORS.inkGhost,
    width: '40%',
  },
  ratingBigNumber: {
    ...TYPOGRAPHY.display,
    fontSize: 42,
    fontWeight: '700',
    color: COLORS.primary,
    lineHeight: 46,
  },
  starsRow: {
    marginVertical: 4,
  },
  starsText: {
    fontSize: 11,
  },
  ratingCount: {
    fontSize: 10,
    color: COLORS.inkLight,
  },
  ratingRight: {
    flex: 1,
    paddingLeft: 16,
  },
  ratingPromo: {
    fontSize: 12,
    color: COLORS.inkMid,
    lineHeight: 18,
  },
  feedCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    padding: 16,
    ...SHADOW.sm,
  },
  feedHeader: {
    ...TYPOGRAPHY.title,
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primaryDark,
    marginBottom: 14,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  feedItem: {
    flexDirection: 'row',
    gap: 12,
    paddingVertical: 10,
    alignItems: 'flex-start',
  },
  feedItemDivider: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.inkGhost,
  },
  feedIconWrap: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.surfaceAlt,
    justifyContent: 'center',
    alignItems: 'center',
  },
  feedIcon: {
    fontSize: 14,
  },
  feedText: {
    fontSize: 12,
    color: COLORS.ink,
    lineHeight: 17,
  },
  feedTime: {
    fontSize: 9,
    color: COLORS.inkLight,
    marginTop: 3,
  },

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