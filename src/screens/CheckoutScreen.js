import React, { useState } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, Alert, ScrollView } from 'react-native';

export default function CheckoutScreen({ navigation }) {
  const [nama, setNama] = useState('');
  const [email, setEmail] = useState('');
  const [telepon, setTelepon] = useState('');

  const handleGoToPayment = () => {
    if (!nama || !email || !telepon) {
      Alert.alert('Eitss, Tunggu Dulu! 🛑', 'Semua kolom biodata harus diisi lengkap ya bestie.');
      return;
    }
    if (!email.includes('@')) {
      Alert.alert('Email Salah Format ❌', 'Tolong masukkan format alamat email yang benar.');
      return;
    }
    navigation.navigate('Payment', { biodata: { nama, email, telepon } });
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 24 }}>
      <Text style={styles.title}>Biodata Calon Penghuni 📝</Text>
      <Text style={styles.subtitle}>Harap isi data dirimu dengan benar untuk keperluan pembuatan berkas sewa kost.</Text>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Nama Lengkap</Text>
        <TextInput style={styles.input} value={nama} onChangeText={setNama} placeholder="Masukkan nama lengkapmu" placeholderTextColor="#CBA1AC" />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Alamat Email Aktif</Text>
        <TextInput style={styles.input} value={email} onChangeText={setEmail} placeholder="kamu@gmail.com" keyboardType="email-address" autoCapitalize="none" placeholderTextColor="#CBA1AC" />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Nomor Telepon / WhatsApp</Text>
        <TextInput style={styles.input} value={telepon} onChangeText={setTelepon} placeholder="Contoh: 0812345678" keyboardType="phone-pad" placeholderTextColor="#CBA1AC" />
      </View>

      <TouchableOpacity activeOpacity={0.8} style={styles.btnSubmit} onPress={handleGoToPayment}>
        <Text style={styles.btnText}>Pilih Metode Pembayaran ✨</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF0F3' },
  title: { fontSize: 22, fontWeight: '900', color: '#4A1525', marginBottom: 4 },
  subtitle: { fontSize: 13, color: '#FF7096', fontWeight: '500', marginBottom: 24, lineHeight: 18 },
  inputGroup: { marginBottom: 18 },
  label: { fontSize: 14, fontWeight: '700', color: '#FF477E', marginBottom: 8 },
  input: { backgroundColor: '#fff', paddingHorizontal: 16, paddingVertical: 14, borderRadius: 16, borderWidth: 1.5, borderColor: '#FFCCD5', fontSize: 15, color: '#4A1525', fontWeight: '600' },
  btnSubmit: { backgroundColor: '#FF477E', padding: 16, borderRadius: 16, alignItems: 'center', marginTop: 20 },
  btnText: { color: '#fff', fontWeight: '800', fontSize: 16 }
});