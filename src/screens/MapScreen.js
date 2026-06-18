import React from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, ScrollView, Linking, Alert
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, SHADOW, SHADOW_SM } from '../constants/Theme';
import { KOST_INFO } from '../data/rooms';
import GradientHeader from '../components/Header';

export default function MapScreen({ navigation }) {
  const insets = useSafeAreaInsets();

  const openMaps = () => {
    const url = `https://www.google.com/maps?q=-7.5617906,110.7366974&z=17&hl=id`;
    Linking.openURL(url).catch(() => Alert.alert('Error', 'Tidak bisa membuka Maps'));
  };

  const openWA = () => {
    Linking.openURL(`https://wa.me/${KOST_INFO.whatsapp.replace(/[^0-9]/g, '')}`).catch(() => {});
  };

  const nearbyPlaces = [
    { icon: '🎓', name: 'UIN Raden Mas Said Surakarta', dist: '± 5 menit jalan kaki' },
    { icon: '🏪', name: 'Minimarket / Alfamart', dist: '± 2 menit jalan kaki' },
    { icon: '🍜', name: 'Warung Makan', dist: '± 1 menit jalan kaki' },
    { icon: '🚌', name: 'Halte Trans Solo', dist: '± 5 menit berkendara' },
    { icon: '🏥', name: 'Puskesmas Kartasura', dist: '± 7 menit berkendara' },
    { icon: '🛒', name: 'Pasar Kartasura', dist: '± 10 menit berkendara' },
  ];

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.offWhite }}>
      <GradientHeader title="Lokasi Kost 🗺️" subtitle="Dekat UIN Surakarta" onBack={() => navigation.goBack()} />

      <ScrollView contentContainerStyle={styles.content}>
        {/* Map placeholder */}
        <TouchableOpacity style={styles.mapCard} onPress={openMaps} activeOpacity={0.9}>
          <View style={styles.mapPlaceholder}>
            <Text style={styles.mapEmoji}>🗺️</Text>
            <Text style={styles.mapPlaceholderTitle}>Twin Kost</Text>
            <Text style={styles.mapPlaceholderSub}>Dekat UIN Raden Mas Said</Text>
            <View style={styles.mapOpenBtn}>
              <Text style={styles.mapOpenBtnText}>📍 Buka di Google Maps</Text>
            </View>
            <Text style={styles.mapCoords}>Koordinat: -7.5560, 110.7760</Text>
          </View>
        </TouchableOpacity>

        {/* Address */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>📍 Alamat Lengkap</Text>
          <Text style={styles.address}>{KOST_INFO.address}</Text>
          <TouchableOpacity style={styles.dirBtn} onPress={openMaps}>
            <Text style={styles.dirBtnText}>🗺️ Petunjuk Arah</Text>
          </TouchableOpacity>
        </View>

        {/* Nearby */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>📌 Tempat Terdekat</Text>
          {nearbyPlaces.map(p => (
            <View key={p.name} style={styles.nearbyRow}>
              <Text style={styles.nearbyIcon}>{p.icon}</Text>
              <View>
                <Text style={styles.nearbyName}>{p.name}</Text>
                <Text style={styles.nearbyDist}>{p.dist}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* Contact */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>📞 Tanya Lokasi</Text>
          <Text style={styles.contactDesc}>Bingung menemukan lokasi? Hubungi kami!</Text>
          <TouchableOpacity style={styles.waBtn} onPress={openWA}>
            <Text style={styles.waBtnText}>💬 Chat WhatsApp</Text>
          </TouchableOpacity>
          <Text style={styles.contactNum}>{KOST_INFO.phone}</Text>
        </View>

        {/* Fasilitas area */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>🏡 Area Kost</Text>
          {[
            { icon: '🚗', label: 'Parkiran motor luas & aman' },
            { icon: '👔', label: 'Area jemur baju yang luas' },
            { icon: '🪑', label: 'Kursi santai di depan kamar' },
            { icon: '🌿', label: 'Lingkungan bersih & nyaman' },
            { icon: '🔒', label: 'Akses keamanan 24 jam' },
          ].map(f => (
            <View key={f.label} style={styles.areaRow}>
              <Text style={styles.areaIcon}>{f.icon}</Text>
              <Text style={styles.areaLabel}>{f.label}</Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { padding: 20, gap: 16, paddingBottom: 40 },
  mapCard: { borderRadius: 20, overflow: 'hidden', ...SHADOW },
  mapPlaceholder: {
    height: 220, backgroundColor: COLORS.softPink,
    justifyContent: 'center', alignItems: 'center', gap: 6,
    borderWidth: 2, borderColor: COLORS.border, borderRadius: 20,
  },
  mapEmoji: { fontSize: 48 },
  mapPlaceholderTitle: { fontSize: 18, fontWeight: '800', color: COLORS.primaryDark, fontFamily: 'serif' },
  mapPlaceholderSub: { fontSize: 13, color: COLORS.textLight },
  mapOpenBtn: { marginTop: 8, backgroundColor: COLORS.primary, paddingHorizontal: 24, paddingVertical: 10, borderRadius: 12 },
  mapOpenBtnText: { color: COLORS.white, fontWeight: '700', fontSize: 14 },
  mapCoords: { fontSize: 11, color: COLORS.textMuted, marginTop: 4 },
  card: { backgroundColor: COLORS.white, borderRadius: 18, padding: 18, ...SHADOW_SM },
  cardTitle: { fontSize: 15, fontWeight: '700', color: COLORS.text, fontFamily: 'serif', marginBottom: 12 },
  address: { fontSize: 14, color: COLORS.textLight, lineHeight: 22, marginBottom: 12 },
  dirBtn: { backgroundColor: COLORS.softPink, padding: 12, borderRadius: 12, alignItems: 'center' },
  dirBtnText: { fontSize: 14, fontWeight: '700', color: COLORS.primary },
  nearbyRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  nearbyIcon: { fontSize: 24, width: 30 },
  nearbyName: { fontSize: 13, fontWeight: '600', color: COLORS.text },
  nearbyDist: { fontSize: 12, color: COLORS.textLight, marginTop: 2 },
  contactDesc: { fontSize: 13, color: COLORS.textLight, marginBottom: 12 },
  waBtn: { backgroundColor: '#25D366', borderRadius: 12, paddingVertical: 13, alignItems: 'center', marginBottom: 8 },
  waBtnText: { color: COLORS.white, fontWeight: '700', fontSize: 15 },
  contactNum: { textAlign: 'center', fontSize: 13, color: COLORS.textLight },
  areaRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8 },
  areaIcon: { fontSize: 22 },
  areaLabel: { fontSize: 14, color: COLORS.text, fontWeight: '500' },
});