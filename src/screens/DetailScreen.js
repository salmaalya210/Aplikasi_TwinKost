import React from 'react';
import { StyleSheet, Text, View, Image, ScrollView, TouchableOpacity, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function DetailScreen({ route, navigation }) {
  const { room } = route.params;

  const handlePesanKamar = async () => {
    try {
      await AsyncStorage.setItem('cart_item', JSON.stringify(room));
      // LANGSUNG DIALIKHAN KE HALAMAN KERANJANG (Flow diperbaiki)
      navigation.navigate('Cart');
    } catch (error) {
      Alert.alert('Error', 'Gagal memasukkan kamar ke keranjang.');
    }
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.imageContainer}>
        <Image source={{ uri: room.image }} style={styles.mainImage} />
        <View style={styles.priceTag}>
          <Text style={styles.priceText}>Rp {room.price.toLocaleString('id-ID')}/bln</Text>
        </View>
      </View>

      <View style={styles.detailsWrapper}>
        <Text style={styles.roomTitle}>{room.name}</Text>
        <Text style={styles.roomSubtitle}>Fasilitas Kamar Mandiri & Bersama</Text>
        
        <View style={styles.divider} />

        <Text style={styles.sectionHeader}>🛏️ Kamar Pribadi Anda</Text>
        <View style={styles.gridContainer}>
          <Text style={styles.gridItem}>• Kasur Berdipan</Text>
          <Text style={styles.gridItem}>• Meja Berongga</Text>
          <Text style={styles.gridItem}>• Kamar Mandi Dalam</Text>
        </View>

        <Text style={styles.sectionHeader}>🤝 Fasilitas Bersama (Free!)</Text>
        <View style={styles.gridContainer}>
          <Text style={styles.gridItem}>• Dapur Bersama</Text>
          <Text style={styles.gridItem}>• Kulkas Bersama</Text>
          <Text style={styles.gridItem}>• Akses Air Bersih</Text>
          <Text style={styles.gridItem}>• WiFi Kencang</Text>
        </View>

        <View style={styles.warningBox}>
          <Text style={styles.warningText}>⚠️ Catatan Penting: Biaya token listrik dibayar masing-masing oleh penghuni kamar ya!</Text>
        </View>

        <TouchableOpacity activeOpacity={0.8} style={styles.primaryButton} onPress={handlePesanKamar}>
          <Text style={styles.buttonText}>Pesan Kamar & Ambil Slot 🚀</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF0F3' },
  imageContainer: { position: 'relative' },
  mainImage: { width: '100%', height: 280, borderBottomLeftRadius: 24, borderBottomRightRadius: 24 },
  priceTag: { position: 'absolute', bottom: 20, right: 20, backgroundColor: '#FF477E', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20 },
  priceText: { color: '#fff', fontWeight: '800', fontSize: 16 },
  detailsWrapper: { padding: 24 },
  roomTitle: { fontSize: 24, fontWeight: '900', color: '#4A1525' },
  roomSubtitle: { fontSize: 13, color: '#FF7096', fontWeight: '600', marginTop: 2 },
  divider: { height: 1.5, backgroundColor: '#FFCCD5', marginVertical: 16 },
  sectionHeader: { fontSize: 15, fontWeight: '800', color: '#FF477E', marginTop: 10, marginBottom: 8 },
  gridContainer: { backgroundColor: '#fff', padding: 14, borderRadius: 16, marginBottom: 15 },
  gridItem: { fontSize: 14, color: '#594147', marginVertical: 3, fontWeight: '500' },
  warningBox: { backgroundColor: '#FFE3E8', padding: 12, borderRadius: 12, borderLeftWidth: 4, borderLeftColor: '#FF477E', marginVertical: 10 },
  warningText: { fontSize: 12, color: '#C9184A', fontWeight: '600', lineHeight: 16 },
  primaryButton: { backgroundColor: '#FF477E', padding: 16, borderRadius: 16, alignItems: 'center', marginTop: 20, shadowColor: '#FF477E', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 4 },
  buttonText: { color: '#fff', fontWeight: '800', fontSize: 16 },
});