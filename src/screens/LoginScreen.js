import React, { useState, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, Alert, KeyboardAvoidingView, Platform,
  ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '../supabase';
import { useApp } from '../AppContext';
import { COLORS, TYPOGRAPHY, RADIUS, SHADOW } from '../constants/Theme';

export default function LoginScreen({ navigation, route }) {
  const insets = useSafeAreaInsets();
  const { saveUser } = useApp();
  const [email, setEmail]       = useState('tester@twinkost.com');
  const [password, setPassword] = useState('123456');
  const [loading, setLoading]   = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [loginMode, setLoginMode] = useState('user'); // 'user' | 'admin'

  // Auto-register tester account and handle route prefill
  useEffect(() => {
    // Not auto-registering tester since we use Supabase now
    // registerTester();

    if (route.params?.registeredEmail) {
      setEmail(route.params.registeredEmail);
    }
    if (route.params?.registeredPassword) {
      setPassword(route.params.registeredPassword);
    }
  }, [route.params?.registeredEmail, route.params?.registeredPassword]);

  const showAlert = (title, message, onPressOk = null) => {
    if (Platform.OS === 'web') {
      alert(`${title}\n\n${message}`);
      if (onPressOk) onPressOk();
    } else {
      Alert.alert(title, message, onPressOk ? [{ text: 'OK', onPress: onPressOk }] : undefined, { cancelable: false });
    }
  };

  const handleLogin = async () => {
    if (!email.trim() || !password) {
      return showAlert('Lengkapi data', 'Email dan password wajib diisi.');
    }
    
    setLoading(true);
    try {
      if (loginMode === 'admin') {
        const ADMIN_EMAIL = 'admin';
        const ADMIN_PASS = 'admin123'; 
        
        if (email.trim() === ADMIN_EMAIL && password === ADMIN_PASS) {
          const adminUser = {
            id: 'admin-id',
            name: 'Admin',
            email: ADMIN_EMAIL,
            role: 'admin',
            avatar: '👑'
          };
          await saveUser(adminUser);
          
          navigation.reset({
            index: 0,
            routes: [{ name: 'AdminDashboard' }],
          });
        } else {
          showAlert('Gagal masuk', 'Kredensial admin salah.');
        }
        setLoading(false);
        return;
      }

      // LoginMode: user
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password: password
      });

      if (error) {
        setLoading(false);
        return showAlert('Gagal masuk', error.message);
      }
      
      const safeUser = {
        id: data.user.id,
        email: data.user.email,
        name: data.user.user_metadata?.name || 'User',
        phone: data.user.user_metadata?.phone || '',
        role: data.user.user_metadata?.role || 'user',
        avatar: data.user.user_metadata?.avatar || '👤'
      };

      await saveUser(safeUser);
      
      // Reset navigasi ke Home
      navigation.reset({
        index: 0,
        routes: [{ name: 'Home' }],
      });
    } catch (err) {
      showAlert('Error', 'Terjadi masalah saat masuk. Coba lagi.');
    } finally {
      setLoading(false);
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
        contentContainerStyle={[styles.content, { paddingTop: insets.top + 20, flexGrow: 1 }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Brand hero dengan gradasi premium */}
        <LinearGradient
          colors={[COLORS.gradientStart, COLORS.gradientMid, COLORS.gradientEnd]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.hero}
        >
          <View style={styles.logoMark}>
            <Text style={styles.logoMarkText}>TK</Text>
          </View>
          <Text style={styles.brandName}>Twin Kost</Text>
          <Text style={styles.brandTagline}>Kost Nyaman Dekat UIN Surakarta</Text>
        </LinearGradient>

        {/* Form card */}
        <View style={styles.card}>
          <Text style={styles.cardHeading}>Selamat Datang 👋</Text>
          <Text style={styles.cardSubtext}>Masuk dengan email dan password untuk melanjutkan</Text>

          {/* Toggle User / Admin */}
          <View style={styles.tabContainer}>
            <TouchableOpacity 
              style={[styles.tabBtn, loginMode === 'user' && styles.tabBtnActive]}
              onPress={() => setLoginMode('user')}
            >
              <Text style={[styles.tabBtnText, loginMode === 'user' && styles.tabBtnTextActive]}>Penyewa</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.tabBtn, loginMode === 'admin' && styles.tabBtnActive]}
              onPress={() => setLoginMode('admin')}
            >
              <Text style={[styles.tabBtnText, loginMode === 'admin' && styles.tabBtnTextActive]}>Admin</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>EMAIL</Text>
            <TextInput
              style={styles.input}
              placeholder="nama@email.com"
              placeholderTextColor={COLORS.inkGhost}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>PASSWORD</Text>
            <View style={styles.passWrap}>
              <TextInput
                style={[styles.input, { flex: 1, borderWidth: 0, paddingRight: 44 }]}
                placeholder="••••••••"
                placeholderTextColor={COLORS.inkGhost}
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPass}
                autoCapitalize="none"
              />
              <TouchableOpacity
                onPress={() => setShowPass(p => !p)}
                style={styles.eyeBtn}
              >
                <Text style={styles.eyeIcon}>{showPass ? '🙈' : '👁️'}</Text>
              </TouchableOpacity>
            </View>
          </View>

          <TouchableOpacity
            style={[styles.primaryBtn, loading && styles.primaryBtnDisabled]}
            onPress={handleLogin}
            disabled={loading}
            activeOpacity={0.85}
          >
            {loading
              ? <ActivityIndicator color="#fff" size="small" />
              : <Text style={styles.primaryBtnText}>Masuk</Text>
            }
          </TouchableOpacity>

          {loginMode === 'user' && (
            <>
              <View style={styles.dividerRow}>
                <View style={styles.dividerLine} />
                <Text style={styles.dividerText}>atau</Text>
                <View style={styles.dividerLine} />
              </View>

              <TouchableOpacity
                style={styles.secondaryBtn}
                onPress={() => navigation.navigate('Register')}
                activeOpacity={0.8}
              >
                <Text style={styles.secondaryBtnText}>Daftar Akun Baru</Text>
              </TouchableOpacity>
            </>
          )}
        </View>

        <Text style={styles.footer}>Twin Kost © 2026 · Surakarta</Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.canvas },
  content:   { paddingHorizontal: 24, paddingBottom: 40 },
  hero: {
    alignItems: 'center',
    paddingVertical: 44,
    marginBottom: 24,
    borderRadius: 28,
    overflow: 'hidden',
  },
  logoMark: {
    width: 72, height: 72, borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.25)',
    justifyContent: 'center', alignItems: 'center',
    marginBottom: 14,
    borderWidth: 2, borderColor: 'rgba(255,255,255,0.4)',
  },
  logoMarkText: {
    ...TYPOGRAPHY.display,
    fontSize: 26, fontWeight: '700', color: '#fff',
  },
  brandName: {
    ...TYPOGRAPHY.display,
    fontSize: 30, fontWeight: '700',
    color: '#fff', letterSpacing: -0.5,
  },
  brandTagline: {
    fontSize: 13, color: 'rgba(255,255,255,0.8)',
    marginTop: 6, letterSpacing: 0.2,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    padding: 28,
    ...SHADOW.md,
  },
  cardHeading: {
    ...TYPOGRAPHY.title,
    fontSize: 22, fontWeight: '700',
    color: COLORS.ink,
    marginBottom: 4,
  },
  cardSubtext: {
    fontSize: 13, color: COLORS.inkLight,
    marginBottom: 20,
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: COLORS.canvas,
    borderRadius: RADIUS.md,
    padding: 4,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: COLORS.inkGhost,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: RADIUS.sm,
  },
  tabBtnActive: {
    backgroundColor: COLORS.primary,
  },
  tabBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.inkMid,
  },
  tabBtnTextActive: {
    color: '#fff',
  },
  fieldGroup:  { marginBottom: 18 },
  fieldLabel:  {
    fontSize: 10, fontWeight: '700',
    color: COLORS.primary,
    letterSpacing: 1.2,
    marginBottom: 7,
  },
  input: {
    borderWidth: 1.5, borderColor: COLORS.inkGhost,
    borderRadius: RADIUS.md,
    paddingHorizontal: 16, paddingVertical: 13,
    fontSize: 15, color: COLORS.ink,
    backgroundColor: COLORS.canvas,
  },
  passWrap: {
    flexDirection: 'row', alignItems: 'center',
    borderWidth: 1.5, borderColor: COLORS.inkGhost,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.canvas,
    paddingHorizontal: 16,
  },
  eyeBtn:  { position: 'absolute', right: 14, padding: 6 },
  eyeIcon: { fontSize: 16 },
  primaryBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.md,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 8,
    ...SHADOW.sm,
  },
  primaryBtnDisabled: { opacity: 0.7 },
  primaryBtnText: {
    color: '#fff', fontSize: 15, fontWeight: '700', letterSpacing: 0.3,
  },
  dividerRow: {
    flexDirection: 'row', alignItems: 'center',
    marginVertical: 20, gap: 10,
  },
  dividerLine: { flex: 1, height: 1, backgroundColor: COLORS.inkGhost },
  dividerText: { fontSize: 12, color: COLORS.inkLight },
  secondaryBtn: {
    borderWidth: 1.5, borderColor: COLORS.primary,
    borderRadius: RADIUS.md, paddingVertical: 14,
    alignItems: 'center',
  },
  secondaryBtnText: {
    color: COLORS.primary, fontSize: 15, fontWeight: '600',
  },
  footer: {
    textAlign: 'center', color: COLORS.inkGhost,
    fontSize: 11, marginTop: 28,
  },
});