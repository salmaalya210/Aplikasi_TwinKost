import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, Alert, KeyboardAvoidingView, Platform,
} from 'react-native';
import { useApp } from '../AppContext';
import { COLORS, TYPOGRAPHY, RADIUS, SHADOW } from '../constants/Theme';
import Header from '../components/Header';

const SECTIONS = [
  {
    title: 'Data Diri',
    fields: [
      { key: 'fullName',  label: 'NAMA LENGKAP',       placeholder: 'Sesuai KTP',           keyboard: 'default',       required: true  },
      { key: 'nik',       label: 'NIK (KTP)',           placeholder: '16 digit NIK',          keyboard: 'numeric',       required: true  },
      { key: 'email',     label: 'EMAIL',               placeholder: 'nama@email.com',        keyboard: 'email-address', required: true, autoCap: 'none' },
      { key: 'phone',     label: 'NO. HP / WHATSAPP',   placeholder: '08xxxxxxxxxx',          keyboard: 'phone-pad',     required: true  },
      { key: 'job',       label: 'PEKERJAAN / STATUS',  placeholder: 'Mahasiswa / Karyawan',  keyboard: 'default',       required: false },
    ],
  },
  {
    title: 'Alamat Asal',
    fields: [
      { key: 'address',          label: 'ALAMAT LENGKAP',        placeholder: 'Jl. ..., Kota, Provinsi', keyboard: 'default', required: true,  multi: true },
      { key: 'emergencyContact', label: 'KONTAK DARURAT',        placeholder: 'Nama — No. HP wali',       keyboard: 'default', required: false },
    ],
  },
  {
    title: 'Info Masuk',
    fields: [
      { key: 'moveInDate', label: 'RENCANA MASUK', placeholder: 'DD/MM/YYYY', keyboard: 'numeric', required: true  },
      { key: 'duration',   label: 'DURASI SEWA',   placeholder: '1',          keyboard: 'numeric', required: false },
    ],
  },
];

const STEPS = ['Keranjang', 'Biodata', 'Pembayaran', 'Selesai'];

export default function BiodataScreen({ navigation }) {
  const { user, cart } = useApp();
  const [form, setForm] = useState({
    fullName: user?.name || 'Rian Hidayat',
    email:    user?.email || 'tester@twinkost.com',
    phone:    user?.phone || '081234567890',
    nik: '3372012345678901',
    address: 'Jl. Ahmad Yani No. 12, Kartasura, Sukoharjo',
    job: 'Mahasiswa UIN Surakarta',
    emergencyContact: 'Ibu Sarah (Ibu) — 081298765432',
    moveInDate: '01/06/2026',
    duration: '3',
  });

  const update = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleNext = () => {
    const required = ['fullName', 'email', 'phone', 'nik', 'address', 'moveInDate'];
    for (const k of required) {
      if (!form[k]?.trim()) return Alert.alert('Data tidak lengkap', `Kolom "${k}" wajib diisi.`);
    }
    if (form.nik.length !== 16) return Alert.alert('NIK tidak valid', 'NIK harus 16 digit.');
    navigation.navigate('Payment', { biodata: form, cart });
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={{ flex: 1, backgroundColor: COLORS.canvas }}>
        <Header title="Biodata" subtitle="Langkah 1 dari 2" onBack={() => navigation.goBack()} />

        {/* Step indicator */}
        <View style={styles.stepper}>
          {STEPS.map((s, i) => (
            <React.Fragment key={s}>
              <View style={styles.stepNode}>
                <View style={[styles.stepCircle, i <= 1 && styles.stepCircleActive]}>
                  <Text style={[styles.stepNum, i <= 1 && styles.stepNumActive]}>{i + 1}</Text>
                </View>
                <Text style={[styles.stepLabel, i <= 1 && styles.stepLabelActive]}>{s}</Text>
              </View>
              {i < STEPS.length - 1 && (
                <View style={[styles.stepLine, i < 1 && styles.stepLineActive]} />
              )}
            </React.Fragment>
          ))}
        </View>

        <ScrollView contentContainerStyle={styles.scroll}>
          {SECTIONS.map(sec => (
            <View key={sec.title} style={styles.sectionCard}>
              <Text style={styles.sectionTitle}>{sec.title}</Text>
              {sec.fields.map(f => (
                <View key={f.key} style={styles.fieldWrap}>
                  <Text style={styles.fieldLabel}>
                    {f.label}
                    {f.required ? <Text style={styles.required}> *</Text> : <Text style={styles.optional}>  (opsional)</Text>}
                  </Text>
                  <TextInput
                    style={[styles.input, f.multi && styles.inputMulti]}
                    placeholder={f.placeholder}
                    placeholderTextColor={COLORS.inkGhost}
                    value={form[f.key]}
                    onChangeText={v => update(f.key, v)}
                    keyboardType={f.keyboard || 'default'}
                    autoCapitalize={f.autoCap || (f.keyboard === 'email-address' ? 'none' : 'sentences')}
                    multiline={!!f.multi}
                    numberOfLines={f.multi ? 3 : 1}
                  />
                </View>
              ))}
            </View>
          ))}

          {/* Order summary */}
          <View style={styles.summaryCard}>
            <Text style={styles.summaryTitle}>Ringkasan Pesanan</Text>
            {cart.map(r => (
              <View key={r.id} style={styles.summaryRow}>
                <Text style={styles.summaryRoomName}>{r.name}</Text>
                <Text style={styles.summaryPrice}>Rp {r.price.toLocaleString('id-ID')}/bln</Text>
              </View>
            ))}
            <View style={styles.summaryDivider} />
            <View style={styles.summaryRow}>
              <Text style={styles.summaryTotalLabel}>Total</Text>
              <Text style={styles.summaryTotalVal}>
                Rp {cart.reduce((s, r) => s + r.price, 0).toLocaleString('id-ID')}/bln
              </Text>
            </View>
          </View>

          <TouchableOpacity style={styles.nextBtn} onPress={handleNext} activeOpacity={0.85}>
            <Text style={styles.nextBtnText}>Lanjut ke Pembayaran →</Text>
          </TouchableOpacity>
        </ScrollView>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  stepper: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 20, paddingVertical: 14,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1, borderBottomColor: COLORS.inkGhost,
  },
  stepNode:   { alignItems: 'center', flex: 1 },
  stepCircle: {
    width: 24, height: 24, borderRadius: 12,
    backgroundColor: COLORS.inkGhost,
    justifyContent: 'center', alignItems: 'center', marginBottom: 4,
  },
  stepCircleActive: { backgroundColor: COLORS.primary },
  stepNum:          { fontSize: 11, fontWeight: '800', color: COLORS.surface },
  stepNumActive:    { color: '#fff' },
  stepLabel:        { fontSize: 9, color: COLORS.inkGhost, fontWeight: '600', textAlign: 'center' },
  stepLabelActive:  { color: COLORS.primary },
  stepLine:         { flex: 1, height: 2, backgroundColor: COLORS.inkGhost, marginBottom: 16 },
  stepLineActive:   { backgroundColor: COLORS.primary },

  scroll: { padding: 20, gap: 16, paddingBottom: 48 },

  sectionCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 18, padding: 18,
    ...SHADOW.sm,
  },
  sectionTitle: {
    ...TYPOGRAPHY.title,
    fontSize: 16, fontWeight: '700',
    color: COLORS.ink, marginBottom: 4,
  },
  fieldWrap:  { marginTop: 14 },
  fieldLabel: {
    fontSize: 10, fontWeight: '700',
    color: COLORS.primary, letterSpacing: 1.2, marginBottom: 7,
  },
  required: { color: COLORS.error },
  optional: { fontSize: 9, color: COLORS.inkLight, fontWeight: '400', letterSpacing: 0.5 },
  input: {
    borderWidth: 1.5, borderColor: COLORS.inkGhost,
    borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12,
    fontSize: 14, color: COLORS.ink, backgroundColor: COLORS.canvas,
  },
  inputMulti: { height: 78, textAlignVertical: 'top' },

  summaryCard: {
    backgroundColor: COLORS.surfaceAlt,
    borderRadius: 18, padding: 18,
    borderWidth: 1.5, borderColor: COLORS.blush,
  },
  summaryTitle: {
    ...TYPOGRAPHY.title,
    fontSize: 14, fontWeight: '700',
    color: COLORS.primaryDark, marginBottom: 12,
  },
  summaryRow:   { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  summaryRoomName: { fontSize: 13, color: COLORS.inkMid, flex: 1 },
  summaryPrice: { fontSize: 13, fontWeight: '700', color: COLORS.primary },
  summaryDivider: { height: 1, backgroundColor: COLORS.blush, marginVertical: 8 },
  summaryTotalLabel: { fontSize: 14, fontWeight: '700', color: COLORS.ink },
  summaryTotalVal: { fontSize: 16, fontWeight: '700', color: COLORS.primary },

  nextBtn: {
    backgroundColor: COLORS.primary, borderRadius: 14,
    paddingVertical: 16, alignItems: 'center',
    ...SHADOW.sm,
  },
  nextBtnText: { color: '#fff', fontSize: 15, fontWeight: '700' },
});