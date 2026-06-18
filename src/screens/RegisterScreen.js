import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, Alert, KeyboardAvoidingView, Platform,
  ActivityIndicator,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { supabase } from '../supabase';
import { COLORS, TYPOGRAPHY, RADIUS, SHADOW } from '../constants/Theme';

const FIELDS = [
  { key: 'name',     label: 'NAMA LENGKAP', placeholder: 'Sesuai identitas', keyboard: 'default',       autoCap: 'words',    secure: false },
  { key: 'email',    label: 'EMAIL',         placeholder: 'nama@email.com',   keyboard: 'email-address', autoCap: 'none',     secure: false },
  { key: 'phone',    label: 'NO. HP / WA',   placeholder: '08xxxxxxxxxx',     keyboard: 'phone-pad',     autoCap: 'none',     secure: false },
  { key: 'password', label: 'PASSWORD',      placeholder: 'Min. 6 karakter',  keyboard: 'default',       autoCap: 'none',     secure: true  },
  { key: 'confirm',  label: 'KONFIRMASI PASSWORD', placeholder: 'Ulangi password', keyboard: 'default',  autoCap: 'none',     secure: true  },
];

export default function RegisterScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const [form, setForm]       = useState({ name: '', email: '', phone: '', password: '', confirm: '' });
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);

  const update = (key, val) => setForm(f => ({ ...f, [key]: val }));

  const showAlert = (title, message, onPressOk = null) => {
    if (Platform.OS === 'web') {
      alert(`${title}\n\n${message}`);
      if (onPressOk) onPressOk();
    } else {
      Alert.alert(title, message, onPressOk ? [{ text: 'OK', onPress: onPressOk }] : undefined, { cancelable: false });
    }
  };

  const handleRegister = async () => {
    console.log('handleRegister called with form data:', form);
    if (!form.name.trim() || !form.email.trim() || !form.phone.trim() || !form.password || !form.confirm) {
      return showAlert('Data tidak lengkap', 'Semua kolom wajib diisi.');
    }
    if (form.password !== form.confirm) {
      return showAlert('Password tidak cocok', 'Pastikan kedua password sama.');
    }
    if (form.password.length < 6) {
      return showAlert('Password terlalu pendek', 'Minimal 6 karakter.');
    }

    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signUp({
        email: form.email.trim().toLowerCase(),
        password: form.password,
        options: {
          data: {
            name: form.name.trim(),
            phone: form.phone.trim(),
            role: 'user',
            avatar: '👤'
          }
        }
      });

      if (error) {
        setLoading(false);
        return showAlert('Pendaftaran gagal', error.message);
      }

      // Simpan juga ke AsyncStorage agar daftar penghuni di admin ter-update
      const newUser = {
        id: data?.user?.id || Date.now().toString(),
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        phone: form.phone.trim(),
        avatar: '👤',
        registeredAt: new Date().toISOString(),
      };

      try {
        const existingRaw = await AsyncStorage.getItem('registeredUsers');
        const existingUsers = existingRaw ? JSON.parse(existingRaw) : [];
        // Cegah duplikat berdasarkan email
        const alreadyExists = existingUsers.some(u => u.email === newUser.email);
        if (!alreadyExists) {
          const updatedUsers = [...existingUsers, newUser];
          await AsyncStorage.setItem('registeredUsers', JSON.stringify(updatedUsers));
        }
      } catch (storageErr) {
        console.log('AsyncStorage save error:', storageErr);
      }

      setLoading(false);
      
      showAlert(
        'Akun Berhasil Dibuat',
        'Silakan cek email untuk konfirmasi (jika diaktifkan) atau langsung masuk menggunakan email dan password baru kamu.',
        () => {
          navigation.navigate('Login', { 
            registeredEmail: form.email.trim().toLowerCase(),
            registeredPassword: form.password
          });
        }
      );
    } catch (e) {
      setLoading(false);
      console.log('Registration error:', e);
      showAlert('Error', 'Pendaftaran gagal. Coba lagi.');
    }
  };

  return (
    <KeyboardAvoidingView 
      style={{ flex: 1 }} 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
    >
      <ScrollView
        style={styles.container}
        contentContainerStyle={[styles.content, { paddingTop: insets.top + 16, flexGrow: 1 }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Header dengan Gradasi Premium */}
        <LinearGradient
          colors={[COLORS.gradientStart, COLORS.gradientMid, COLORS.gradientEnd]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.pageHeader}
        >
          <TouchableOpacity onPress={() => navigation.navigate('Login')} style={styles.backBtn}>
            <Text style={styles.backArrow}>← Kembali ke Login</Text>
          </TouchableOpacity>
          <View style={styles.logoRow}>
            <View style={styles.logoMark}>
              <Text style={styles.logoMarkText}>TK</Text>
            </View>
          </View>
          <Text style={styles.heading}>Buat Akun Baru</Text>
          <Text style={styles.subheading}>Bergabung dengan hunian premium Twin Kost</Text>
        </LinearGradient>

        {/* Form card */}
        <View style={styles.card}>
          {FIELDS.map((f) => {
            const isPassword = f.key === 'password';
            const isConfirm = f.key === 'confirm';
            const isSecureEntry = isPassword ? !showPass : isConfirm ? !showConfirmPass : false;

            return (
              <View key={f.key} style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>{f.label}</Text>
                <View style={f.secure ? styles.passWrap : null}>
                  <TextInput
                    style={[styles.input, f.secure && { flex: 1, borderWidth: 0, paddingRight: 40 }]}
                    placeholder={f.placeholder}
                    placeholderTextColor={COLORS.inkGhost}
                    value={form[f.key]}
                    onChangeText={v => update(f.key, v)}
                    keyboardType={f.keyboard}
                    secureTextEntry={isSecureEntry}
                    autoCapitalize={f.autoCap}
                    autoCorrect={false}
                  />
                  {isPassword && (
                    <TouchableOpacity onPress={() => setShowPass(p => !p)} style={styles.eyeBtn}>
                      <Text style={styles.eyeIcon}>{showPass ? '🙈' : '👁️'}</Text>
                    </TouchableOpacity>
                  )}
                  {isConfirm && (
                    <TouchableOpacity onPress={() => setShowConfirmPass(p => !p)} style={styles.eyeBtn}>
                      <Text style={styles.eyeIcon}>{showConfirmPass ? '🙈' : '👁️'}</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            );
          })}

          <TouchableOpacity
            style={[styles.primaryBtn, loading && styles.disabled]}
            onPress={handleRegister}
            disabled={loading}
            activeOpacity={0.85}
          >
            {loading
              ? <ActivityIndicator color="#fff" size="small" />
              : <Text style={styles.primaryBtnText}>Daftar Sekarang</Text>
            }
          </TouchableOpacity>

          <TouchableOpacity onPress={() => navigation.navigate('Login')} style={styles.linkRow}>
            <Text style={styles.linkText}>
              Sudah punya akun?{'   '}
              <Text style={styles.linkBold}>Masuk disini</Text>
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.canvas },
  content:   { paddingHorizontal: 24, paddingBottom: 48 },
  pageHeader: {
    padding: 24,
    borderRadius: 24,
    marginBottom: 20,
    marginTop: 8,
    overflow: 'hidden',
  },
  backBtn: { marginBottom: 16 },
  backArrow: { fontSize: 13, color: '#fff', fontWeight: '600', opacity: 0.9 },
  logoRow: { alignItems: 'center', marginBottom: 12 },
  logoMark: {
    width: 56, height: 56, borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.25)',
    justifyContent: 'center', alignItems: 'center',
    borderWidth: 2, borderColor: 'rgba(255,255,255,0.4)',
  },
  logoMarkText: {
    ...TYPOGRAPHY.display,
    fontSize: 22, fontWeight: '700', color: '#fff',
  },
  heading: {
    ...TYPOGRAPHY.title,
    fontSize: 24, fontWeight: '700',
    color: '#fff', letterSpacing: -0.5,
    textAlign: 'center',
  },
  subheading: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.85)',
    marginTop: 4,
    textAlign: 'center',
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 24, padding: 24,
    ...SHADOW.md,
  },
  fieldGroup:  { marginBottom: 16 },
  fieldLabel:  {
    fontSize: 10, fontWeight: '700',
    color: COLORS.primary, letterSpacing: 1.2,
    marginBottom: 7,
  },
  input: {
    borderWidth: 1.5, borderColor: COLORS.inkGhost,
    borderRadius: 12, paddingHorizontal: 16, paddingVertical: 13,
    fontSize: 15, color: COLORS.ink,
    backgroundColor: COLORS.canvas,
  },
  passWrap: {
    flexDirection: 'row', alignItems: 'center',
    borderWidth: 1.5, borderColor: COLORS.inkGhost,
    borderRadius: 12, backgroundColor: COLORS.canvas,
    paddingHorizontal: 16,
  },
  eyeBtn:  { padding: 8 },
  eyeIcon: { fontSize: 16 },
  primaryBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: 12, paddingVertical: 15,
    alignItems: 'center', marginTop: 8,
    ...SHADOW.sm,
  },
  disabled: { opacity: 0.7 },
  primaryBtnText: { color: '#fff', fontSize: 15, fontWeight: '700', letterSpacing: 0.3 },
  linkRow: { alignItems: 'center', marginTop: 18 },
  linkText: { fontSize: 13, color: COLORS.inkLight },
  linkBold: { color: COLORS.primary, fontWeight: '700' },
});
