import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, SafeAreaView } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useApp } from '../AppContext';
import { COLORS, TYPOGRAPHY, RADIUS, SHADOW } from '../constants/Theme';

export default function AdminManageRoomScreen({ navigation }) {
  const { rooms, updateRoom } = useApp();

  const toggleAvailability = async (id) => {
    const room = rooms.find(r => r.id === id);
    if (room) {
      await updateRoom(id, { available: !room.available });
    }
  };

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <View style={styles.cardInfo}>
        <Text style={styles.roomName}>{item.name} - Lt. {item.floor}</Text>
        <Text style={styles.roomPrice}>Rp {item.price.toLocaleString('id-ID')} /bln</Text>
        <Text style={styles.roomFacilities}>{item.facilities.join(', ')}</Text>
      </View>
      <TouchableOpacity 
        style={[styles.toggleBtn, item.available ? styles.btnAvailable : styles.btnFull]}
        onPress={() => toggleAvailability(item.id)}
      >
        <Text style={styles.toggleBtnText}>{item.available ? 'Tersedia' : 'Penuh'}</Text>
      </TouchableOpacity>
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
        <Text style={styles.headerTitle}>Kelola Kamar</Text>
        <Text style={styles.headerSubtitle}>Atur status ketersediaan kamar kost</Text>
      </LinearGradient>

      <FlatList
        data={rooms}
        keyExtractor={item => item.id.toString()}
        renderItem={renderItem}
        contentContainerStyle={styles.listContainer}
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
  listContainer: { padding: 20, paddingBottom: 40 },
  card: {
    backgroundColor: COLORS.surface,
    padding: 16,
    borderRadius: RADIUS.md,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    ...SHADOW.sm,
  },
  cardInfo: { flex: 1, paddingRight: 12 },
  roomName: { fontSize: 16, fontWeight: '700', color: COLORS.ink, marginBottom: 4 },
  roomPrice: { fontSize: 14, color: COLORS.primary, fontWeight: '600', marginBottom: 6 },
  roomFacilities: { fontSize: 11, color: COLORS.inkLight },
  toggleBtn: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: RADIUS.sm,
  },
  btnAvailable: { backgroundColor: COLORS.success || '#4caf50' },
  btnFull: { backgroundColor: COLORS.error || '#f44336' },
  toggleBtnText: { color: '#fff', fontSize: 12, fontWeight: '700' },
});
