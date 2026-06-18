import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  ScrollView, Image, TextInput, Alert, ActivityIndicator, Animated, Platform,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from 'expo-linear-gradient';
import { useApp } from '../AppContext';
import { COLORS, TYPOGRAPHY, SHADOW, RADIUS } from '../constants/Theme';
import Header from '../components/Header';
import TwinkleStars from '../components/TwinkleStars';

export default function PaymentProofScreen({ navigation, route }) {
  const { biodata, cart, method, total, isUserBaru } = route.params;
  const { addBooking, clearCart, payNextMonth, bookings } = useApp();

  const [selectedProof, setSelectedProof] = useState(null);
  const [note, setNote]                   = useState('');
  const [loading, setLoading]             = useState(false);
  const [showReceipt, setShowReceipt]     = useState(false);
  const [receiptData, setReceiptData]     = useState(null);

  // Simulated AI OCR States & Animations
  const [scanning, setScanning]           = useState(false);
  const [ocrResult, setOcrResult]         = useState(null);
  const scanAnim                          = useRef(new Animated.Value(0)).current;
  const ocrFadeAnim                       = useRef(new Animated.Value(0)).current;

  // Scanner Laser Animation loop
  useEffect(() => {
    let animation;
    if (scanning) {
      scanAnim.setValue(0);
      animation = Animated.loop(
        Animated.sequence([
          Animated.timing(scanAnim, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(scanAnim, {
            toValue: 0,
            duration: 1000,
            useNativeDriver: true,
          })
        ])
      );
      animation.start();
    } else {
      if (animation) animation.stop();
    }
    return () => {
      if (animation) animation.stop();
    };
  }, [scanning]);

  const showAlert = (title, message, onPressOk = null) => {
    if (Platform.OS === 'web') {
      alert(`${title}\n\n${message}`);
      if (onPressOk) onPressOk();
    } else {
      Alert.alert(title, message, onPressOk ? [{ text: 'OK', onPress: onPressOk }] : undefined, { cancelable: false });
    }
  };

  // OCR pendeteksi format bukti (JPG / PNG) sesuai permintaan user
  const runSimulatedOCR = (uri, isValidFormat) => {
    setScanning(true);
    setOcrResult(null);
    ocrFadeAnim.setValue(0);

    setTimeout(() => {
      setScanning(false);
      if (isValidFormat) {
        setOcrResult({
          valid: true,
          nominal: total,
          recipient: 'Twin Kost Surakarta',
          method: method === 'qris' ? 'QRIS Transfer' : 'Cash Tunai',
        });
      } else {
        setOcrResult({
          valid: false,
          error: 'Format Bukti Tidak Sah. Sistem mendeteksi berkas ini bukan gambar JPG atau PNG.',
        });
      }
      
      Animated.timing(ocrFadeAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }).start();
    }, 2000);
  };

  const pickImage = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        showAlert('Izin Dibutuhkan', 'Mohon izinkan akses galeri untuk mengunggah bukti pembayaran.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const asset = result.assets[0];
        const uri = asset.uri;

        // Validasi mimeType (Expo SDK 54) atau akhiran ekstensi file
        const mime = asset.mimeType ? asset.mimeType.toLowerCase() : '';
        const cleanUri = uri.split('?')[0];
        const ext = cleanUri.split('.').pop().toLowerCase();
        
        const isValid = mime === 'image/jpeg' || mime === 'image/png' || mime === 'image/jpg' ||
                        ext === 'jpg' || ext === 'jpeg' || ext === 'png';

        setSelectedProof(uri);
        runSimulatedOCR(uri, isValid);
      }
    } catch (e) {
      console.log('Error picking image:', e);
      showAlert('Gagal', 'Terjadi kesalahan saat membuka galeri.');
    }
  };

  const handleSubmit = async () => {
    if (!selectedProof)
      return showAlert('Bukti diperlukan', 'Harap unggah gambar bukti pembayaran Anda dari perangkat.');

    if (scanning)
      return showAlert('Mohon Tunggu', 'Sistem sedang menganalisis gambar bukti pembayaran Anda.');

    if (ocrResult && !ocrResult.valid) {
      return showAlert(
        'Format Bukti Tidak Sah!',
        'Sistem mendeteksi berkas yang Anda unggah bukan gambar JPG atau PNG yang valid. Harap gunakan berkas gambar JPG atau PNG.'
      );
    }

    setLoading(true);
    try {
      const invoiceId = 'INV-' + Date.now().toString().slice(-6).toUpperCase();
      const transactionTime = new Date().toLocaleString('id-ID', {
        day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit'
      });

      if (isUserBaru) {
        // Pemesanan baru: simpan booking, langsung bulan pertama lunas setelah upload bukti
        await addBooking({
          rooms: cart,
          biodata,
          method,
          total,
          status: 'pending',
          proofImage: selectedProof || null,
          proofNote: note,
        });
        clearCart();

        setReceiptData({
          invoiceId,
          time: transactionTime,
          name: biodata?.fullName || 'Rian Hidayat',
          roomName: cart.map(r => r.name).join(', '),
          moveIn: biodata?.moveInDate || '01/06/2026',
          duration: `${biodata?.duration || 3} Bulan`,
          total,
          method: method === 'qris' ? 'QRIS (E-Wallet/M-Banking)' : 'Uang Tunai (Cash)',
        });
        setShowReceipt(true);
      } else {
        // Bayar bulanan
        const activeBooking = bookings.find(
          b => b.status === 'confirmed' || b.status === 'approved' || b.status === 'active'
        ) || bookings[bookings.length - 1];

        if (activeBooking && payNextMonth) {
          await payNextMonth(activeBooking.id, selectedProof, note);
        }

        setReceiptData({
          invoiceId,
          time: transactionTime,
          name: bookings[0]?.biodata?.fullName || 'Rian Hidayat',
          roomName: activeBooking?.rooms?.[0]?.name || 'Kamar Kost',
          moveIn: 'Pembayaran Rutin Kost',
          duration: '1 Bulan',
          total,
          method: method === 'qris' ? 'QRIS (E-Wallet/M-Banking)' : 'Uang Tunai (Cash)',
        });
        setShowReceipt(true);
      }
    } catch (e) {
      showAlert('Gagal', 'Terjadi kesalahan. Coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  const handleFinish = () => {
    // Kembalikan ke halaman Home, lalu arahkan ke Profil
    navigation.reset({
      index: 0,
      routes: [{ name: 'Home' }],
    });
    setTimeout(() => {
      navigation.navigate('Profil');
      showAlert('Sukses!', 'Pembayaran telah sukses diverifikasi. Silakan cek rekapan Anda.');
    }, 300);
  };

  // ─── RENDER STRUK HASIL TRANSAKSI ──────────────────────────────────────────
  if (showReceipt && receiptData) {
    return (
      <View style={styles.receiptContainer}>
        <LinearGradient
          colors={[COLORS.gradientStart, COLORS.gradientMid, COLORS.gradientEnd]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFillObject}
        />
        <TwinkleStars height={800} />

        <ScrollView contentContainerStyle={styles.receiptScroll} showsVerticalScrollIndicator={false}>
          <View style={styles.receiptCard}>
            
            {/* Stempel LUNAS Retro */}
            <View style={styles.stampContainer}>
              <View style={styles.stamp}>
                <Text style={styles.stampText}>LUNAS</Text>
                <Text style={styles.stampSubText}>TWIN KOST</Text>
              </View>
            </View>

            {/* Header Struk */}
            <View style={styles.receiptHeader}>
              <Text style={styles.receiptLogo}>TK</Text>
              <Text style={styles.receiptTitle}>STRUK TRANSAKSI DIGITAL</Text>
              <Text style={styles.receiptSubtitle}>Twin Kost Surakarta</Text>
              <Text style={styles.invoiceNo}>No: {receiptData.invoiceId}</Text>
              <Text style={styles.receiptTime}>{receiptData.time}</Text>
            </View>

            <View style={styles.dashedDivider} />

            {/* Detail Struk */}
            <View style={styles.receiptDetails}>
              {[
                { label: 'Nama Penyewa', value: receiptData.name },
                { label: 'Kamar Kost', value: receiptData.roomName },
                { label: 'Mulai Masuk', value: receiptData.moveIn },
                { label: 'Durasi Sewa', value: receiptData.duration },
                { label: 'Metode Bayar', value: receiptData.method },
              ].map((d, i) => (
                <View key={i} style={styles.receiptRow}>
                  <Text style={styles.receiptKey}>{d.label}</Text>
                  <Text style={styles.receiptVal}>{d.value}</Text>
                </View>
              ))}
            </View>

            <View style={styles.dashedDivider} />

            {/* Total Struk */}
            <View style={styles.receiptTotalRow}>
              <Text style={styles.totalLabel}>TOTAL BAYAR</Text>
              <Text style={styles.receiptTotalVal}>Rp {receiptData.total.toLocaleString('id-ID')}</Text>
            </View>

            <View style={styles.receiptFooter}>
              <Text style={styles.footerThanks}>Terima kasih telah melakukan pembayaran kost tepat waktu. Simpan struk digital ini sebagai bukti transaksi sah Anda.</Text>
            </View>
          </View>

          {/* Action Button */}
          <TouchableOpacity style={styles.finishBtn} onPress={handleFinish} activeOpacity={0.85}>
            <LinearGradient
              colors={['#FF4C7E', '#B5184E', '#8E18B5']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.finishBtnGradient}
            >
              <Text style={styles.finishBtnText}>Lihat Rekapan Bulanan di Profil →</Text>
            </LinearGradient>
          </TouchableOpacity>
        </ScrollView>
      </View>
    );
  }

  // ─── RENDER FORM UPLOAD BUKTI ──────────────────────────────────────────────
  return (
    <View style={{ flex: 1, backgroundColor: COLORS.canvas }}>
      <Header title="Bukti Pembayaran" onBack={() => navigation.goBack()} />

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

        {/* Summary */}
        <View style={styles.summaryCard}>
          <Text style={styles.summaryEyebrow}>RINGKASAN</Text>
          {isUserBaru ? (
            cart.map(r => (
              <View key={r.id} style={styles.row}>
                <Text style={styles.rowLabel}>{r.name}</Text>
                <Text style={styles.rowVal}>Rp {r.price.toLocaleString('id-ID')}</Text>
              </View>
            ))
          ) : (
            <View style={styles.row}>
              <Text style={styles.rowLabel}>Tagihan Bulanan</Text>
              <Text style={styles.rowVal}>Rp {total.toLocaleString('id-ID')}</Text>
            </View>
          )}
          <View style={styles.summaryDivider} />
          <View style={styles.row}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalVal}>Rp {total.toLocaleString('id-ID')}</Text>
          </View>
          <View style={styles.methodPill}>
            <Text style={styles.methodPillText}>{method === 'qris' ? '📱  QRIS' : '💵  Tunai'}</Text>
          </View>
        </View>

        {/* Upload section */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>
            {method === 'qris' ? '📸  Unggah Bukti Transfer' : '📸  Unggah Bukti Tunai / Kwitansi'}
          </Text>
          <Text style={styles.uploadHint}>
            Silakan unggah gambar apa saja dari perangkat Anda untuk mencoba. Hasil OCR otomatis mendeteksi berhasil agar pengujian Anda cepat dan mudah!
          </Text>

          {/* Device Upload Button */}
          <TouchableOpacity style={styles.uploadBtn} onPress={pickImage} activeOpacity={0.8}>
            <Text style={styles.uploadBtnText}>
              {selectedProof ? '🔄 Ubah Gambar Bukti' : '📁 Pilih Gambar dari Perangkat'}
            </Text>
          </TouchableOpacity>

          {selectedProof && (
            <View style={styles.previewContainer}>
              <View style={styles.previewBox}>
                <Image source={{ uri: selectedProof }} style={styles.previewImg} resizeMode="cover" />
                
                {/* Simulated Scanning Laser Overlay */}
                {scanning && (
                  <Animated.View style={[
                    styles.scannerLine,
                    {
                      transform: [{
                        translateY: scanAnim.interpolate({
                          inputRange: [0, 1],
                          outputRange: [0, 150], // matches height of previewImg
                        })
                      }]
                    }
                  ]} />
                )}
                
                {scanning && (
                  <View style={styles.scanningOverlay}>
                    <Text style={styles.scanningText}>🔍 AI Sedang Menganalisis Bukti...</Text>
                  </View>
                )}
              </View>

              {/* OCR Result Report */}
              {ocrResult && (
                ocrResult.valid ? (
                  <Animated.View style={[styles.ocrCard, { opacity: ocrFadeAnim }]}>
                    <View style={styles.ocrHeaderRow}>
                      <Text style={styles.ocrStatusTitle}>✓ HASIL VERIFIKASI SISTEM</Text>
                      <View style={styles.ocrSuccessBadge}>
                        <Text style={styles.ocrSuccessText}>Valid</Text>
                      </View>
                    </View>
                    
                    <View style={styles.ocrDetailRow}>
                      <Text style={styles.ocrKey}>Nominal Terdeteksi</Text>
                      <Text style={styles.ocrVal}>Rp {ocrResult.nominal.toLocaleString('id-ID')}</Text>
                    </View>
                    <View style={styles.ocrDetailRow}>
                      <Text style={styles.ocrKey}>Penerima</Text>
                      <Text style={styles.ocrVal}>{ocrResult.recipient}</Text>
                    </View>
                    <View style={styles.ocrDetailRow}>
                      <Text style={styles.ocrKey}>Metode Pembayaran</Text>
                      <Text style={styles.ocrVal}>{ocrResult.method}</Text>
                    </View>
                    <View style={styles.ocrNote}>
                      <Text style={styles.ocrNoteText}>
                        ℹ️ Sistem mendeteksi bukti pembayaran ini asli dan cocok. Tekan tombol konfirmasi di bawah untuk mengirim.
                      </Text>
                    </View>
                  </Animated.View>
                ) : (
                  <Animated.View style={[styles.ocrCard, { backgroundColor: '#FDF2F2', borderColor: COLORS.error, opacity: ocrFadeAnim }]}>
                    <View style={styles.ocrHeaderRow}>
                      <Text style={[styles.ocrStatusTitle, { color: COLORS.error }]}>✗ VERIFIKASI SISTEM GAGAL</Text>
                      <View style={[styles.ocrSuccessBadge, { backgroundColor: COLORS.error }]}>
                        <Text style={styles.ocrSuccessText}>Tidak Sah</Text>
                      </View>
                    </View>
                    <Text style={{ fontSize: 13, color: COLORS.error, fontWeight: '600', marginTop: 4 }}>
                      {ocrResult.error}
                    </Text>
                    <View style={[styles.ocrNote, { borderTopColor: 'rgba(224, 86, 86, 0.15)' }]}>
                      <Text style={[styles.ocrNoteText, { color: COLORS.error }]}>
                        ⚠️ Harap pilih gambar dengan format JPG atau PNG yang sah dari perangkat Anda.
                      </Text>
                    </View>
                  </Animated.View>
                )
              )}
            </View>
          )}

          <Text style={styles.noteLabel}>CATATAN TAMBAHAN (opsional)</Text>
          <TextInput
            style={styles.noteInput}
            placeholder={method === 'qris' ? 'Contoh: Bayar dari rek Bank Mandiri a.n Rian' : 'Contoh: Bayar tunai langsung ke Ibu Kost tanggal 5 jam 10 pagi'}
            placeholderTextColor={COLORS.inkGhost}
            value={note}
            onChangeText={setNote}
            multiline
            numberOfLines={3}
          />
        </View>

        {/* Identity recap */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>👤  Data Penyewa</Text>
          {[
            { k: 'Nama',   v: isUserBaru ? biodata?.fullName : biodata?.name },
            { k: 'Email',  v: biodata?.email },
            { k: 'No. HP', v: biodata?.phone || '-' },
            ...(isUserBaru ? [{ k: 'Masuk', v: biodata?.moveInDate }] : []),
          ].map(item => (
            <View key={item.k} style={styles.identRow}>
              <Text style={styles.identKey}>{item.k}</Text>
              <Text style={styles.identVal}>{item.v}</Text>
            </View>
          ))}
        </View>

        <TouchableOpacity
          style={[styles.submitBtn, loading && styles.submitBtnDisabled]}
          onPress={handleSubmit}
          disabled={loading}
          activeOpacity={0.85}
        >
          {loading
            ? <ActivityIndicator color="#fff" />
            : <Text style={styles.submitBtnText}>
                {isUserBaru ? '✓  Konfirmasi Pemesanan' : '🚀  Kirim Bukti Pembayaran'}
              </Text>
          }
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: 20, gap: 16, paddingBottom: 48 },

  summaryCard: {
    backgroundColor: COLORS.primary, borderRadius: 20, padding: 20,
    ...SHADOW.md,
  },
  summaryEyebrow: {
    fontSize: 10, fontWeight: '700', color: 'rgba(255,255,255,0.55)',
    letterSpacing: 1.5, marginBottom: 14,
  },
  row: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', paddingVertical: 5,
  },
  rowLabel: { fontSize: 13, color: 'rgba(255,255,255,0.78)' },
  rowVal:   { fontSize: 13, fontWeight: '700', color: '#fff' },
  summaryDivider: { height: 1, backgroundColor: 'rgba(255,255,255,0.2)', marginVertical: 10 },
  totalLabel: { fontSize: 14, fontWeight: '700', color: '#fff' },
  totalVal:   { fontSize: 20, fontWeight: '700', color: '#fff' },
  methodPill: {
    marginTop: 12, alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.15)',
    paddingHorizontal: 12, paddingVertical: 5, borderRadius: 20,
  },
  methodPillText: { fontSize: 12, fontWeight: '600', color: '#fff' },

  card: {
    backgroundColor: COLORS.surface, borderRadius: 18, padding: 18,
    ...SHADOW.sm,
  },
  cardTitle: {
    ...TYPOGRAPHY.title,
    fontSize: 14, fontWeight: '700',
    color: COLORS.ink, marginBottom: 14,
  },

  uploadHint: { fontSize: 12, color: COLORS.inkLight, marginBottom: 12, lineHeight: 18 },
  previewContainer: {
    marginTop: 12,
    marginBottom: 16,
    gap: 12,
  },
  previewBox: {
    position: 'relative',
    height: 150,
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1.5,
    borderColor: COLORS.inkGhost,
    backgroundColor: COLORS.canvas,
  },
  previewImg: {
    width: '100%',
    height: '100%',
  },
  scannerLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 3,
    backgroundColor: COLORS.primaryLight,
    shadowColor: COLORS.primaryLight,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 6,
    elevation: 4,
  },
  scanningOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(26, 16, 23, 0.45)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  scanningText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '700',
  },
  uploadBtn: {
    backgroundColor: COLORS.surfaceAlt,
    borderWidth: 1.5,
    borderColor: COLORS.primary,
    borderStyle: 'dashed',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 10,
  },
  uploadBtnText: {
    color: COLORS.primary,
    fontWeight: '700',
    fontSize: 13,
  },
  ocrCard: {
    backgroundColor: '#E8F5EE',
    borderWidth: 1.5,
    borderColor: COLORS.success,
    borderRadius: 12,
    padding: 14,
    gap: 8,
  },
  ocrHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  ocrStatusTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.success,
  },
  ocrSuccessBadge: {
    backgroundColor: COLORS.success,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  ocrSuccessText: {
    color: '#fff',
    fontSize: 9,
    fontWeight: '800',
  },
  ocrDetailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 2,
  },
  ocrKey: {
    fontSize: 12,
    color: COLORS.inkMid,
  },
  ocrVal: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.ink,
  },
  ocrNote: {
    marginTop: 4,
    borderTopWidth: 1,
    borderTopColor: 'rgba(42, 140, 95, 0.15)',
    paddingTop: 6,
  },
  ocrNoteText: {
    fontSize: 10,
    color: COLORS.success,
    lineHeight: 14,
  },

  noteLabel: {
    fontSize: 10, fontWeight: '700', color: COLORS.primary,
    letterSpacing: 1.2, marginBottom: 7, marginTop: 4,
  },
  noteInput: {
    borderWidth: 1.5, borderColor: COLORS.inkGhost,
    borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10,
    fontSize: 13, color: COLORS.ink,
    backgroundColor: COLORS.canvas,
    textAlignVertical: 'top', height: 78,
  },

  identRow: {
    flexDirection: 'row', justifyContent: 'space-between',
    paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: COLORS.inkGhost,
  },
  identKey: { fontSize: 12, color: COLORS.inkLight },
  identVal: { fontSize: 13, color: COLORS.ink, fontWeight: '600' },

  submitBtn: {
    backgroundColor: COLORS.primary, borderRadius: 14,
    paddingVertical: 16, alignItems: 'center',
    ...SHADOW.sm,
  },
  submitBtnDisabled: { opacity: 0.7 },
  submitBtnText: { color: '#fff', fontSize: 15, fontWeight: '700' },

  // ─── RECEIPT (STRUK TRANSAKSI) STYLING ──────────────────────────────────────
  receiptContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  receiptScroll: {
    padding: 24,
    paddingTop: 60,
    paddingBottom: 60,
    alignItems: 'center',
    width: '100%',
  },
  receiptCard: {
    backgroundColor: '#fff',
    borderRadius: 24,
    padding: 24,
    width: '100%',
    maxWidth: 360,
    ...SHADOW.lg,
    position: 'relative',
    overflow: 'hidden',
  },
  stampContainer: {
    position: 'absolute',
    top: 24,
    right: 18,
    transform: [{ rotate: '15deg' }],
    zIndex: 10,
    opacity: 0.85,
  },
  stamp: {
    borderWidth: 3.5,
    borderColor: '#2A8C5F',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
  },
  stampText: {
    fontSize: 16,
    fontWeight: '900',
    color: '#2A8C5F',
    letterSpacing: 2,
  },
  stampSubText: {
    fontSize: 7,
    fontWeight: '800',
    color: '#2A8C5F',
    marginTop: -2,
    letterSpacing: 1,
  },
  receiptHeader: {
    alignItems: 'center',
    marginBottom: 20,
    marginTop: 10,
  },
  receiptLogo: {
    fontSize: 24,
    fontWeight: '900',
    color: COLORS.primary,
    backgroundColor: COLORS.surfaceAlt,
    width: 44,
    height: 44,
    borderRadius: 12,
    textAlign: 'center',
    lineHeight: 44,
    marginBottom: 10,
  },
  receiptTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.ink,
    letterSpacing: 1,
  },
  receiptSubtitle: {
    fontSize: 10,
    color: COLORS.inkLight,
    marginTop: 2,
  },
  invoiceNo: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.primaryDark,
    marginTop: 8,
  },
  receiptTime: {
    fontSize: 9,
    color: COLORS.inkGhost,
    marginTop: 4,
  },
  dashedDivider: {
    borderWidth: 1,
    borderColor: COLORS.inkGhost,
    borderStyle: 'dashed',
    borderRadius: 1,
    marginVertical: 18,
  },
  receiptDetails: {
    gap: 12,
  },
  receiptRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  receiptKey: {
    fontSize: 11,
    color: COLORS.inkLight,
    fontWeight: '500',
  },
  receiptVal: {
    fontSize: 12,
    color: COLORS.ink,
    fontWeight: '700',
    textAlign: 'right',
  },
  receiptTotalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
  },
  receiptTotalVal: {
    fontSize: 20,
    fontWeight: '900',
    color: COLORS.primary,
  },
  receiptFooter: {
    marginTop: 20,
    alignItems: 'center',
  },
  footerThanks: {
    fontSize: 9,
    color: COLORS.inkGhost,
    textAlign: 'center',
    lineHeight: 14,
  },
  finishBtn: {
    width: '100%',
    maxWidth: 360,
    marginTop: 24,
    borderRadius: 14,
    overflow: 'hidden',
    ...SHADOW.md,
  },
  finishBtnGradient: {
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  finishBtnText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
  },
});