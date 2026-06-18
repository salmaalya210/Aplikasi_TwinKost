import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ROOMS } from './data/rooms';

const AppContext = createContext();

export function AppProvider({ children }) {
  const [user, setUser]           = useState(null);
  const [cart, setCart]           = useState([]);
  const [bookings, setBookings]   = useState([]);
  const [rooms, setRooms]         = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    try {
      const [userData, bookingsData, roomsData] = await Promise.all([
        AsyncStorage.getItem('user'),
        AsyncStorage.getItem('bookings'),
        AsyncStorage.getItem('rooms'),
      ]);
      if (userData)     setUser(JSON.parse(userData));
      if (bookingsData) setBookings(JSON.parse(bookingsData));
      if (roomsData) {
        setRooms(JSON.parse(roomsData));
      } else {
        setRooms(ROOMS);
        await AsyncStorage.setItem('rooms', JSON.stringify(ROOMS));
      }
    } catch (e) {
      console.log('Load error:', e);
    } finally {
      setIsLoading(false);
    }
  };

  const saveUser = async (userData) => {
    setUser(userData);
    await AsyncStorage.setItem('user', JSON.stringify(userData));
  };

  const logout = async () => {
    setUser(null);
    setCart([]);
    await AsyncStorage.removeItem('user');
  };

  const updateRoom = async (roomId, updates) => {
    const updated = rooms.map(r => r.id === roomId ? { ...r, ...updates } : r);
    setRooms(updated);
    await AsyncStorage.setItem('rooms', JSON.stringify(updated));
  };

  // ── Cart ──────────────────────────────────────────────────
  const addToCart = (room) => {
    if (!cart.find(i => i.id === room.id))
      setCart(prev => [...prev, { ...room }]);
  };
  const removeFromCart = (roomId) =>
    setCart(prev => prev.filter(i => i.id !== roomId));
  const clearCart = () => setCart([]);

  // Helper parsing tanggal
  const parseMoveInDate = (dateStr) => {
    const now = new Date();
    if (!dateStr) return now;

    // Bersihkan spasi dan ganti pembatas lain seperti strip (-) ke slice
    const normalized = dateStr.replace(/[\-\s]/g, '/');
    const parts = normalized.split('/');
    if (parts.length >= 2) {
      const day = parseInt(parts[0], 10) || 1;
      const month = parseInt(parts[1], 10) - 1; // 0-indexed month
      const year = parts[2] ? (parseInt(parts[2], 10) || now.getFullYear()) : now.getFullYear();
      
      const parsedDate = new Date(year, month, day);
      if (!isNaN(parsedDate.getTime())) {
        return parsedDate;
      }
    }
    return now;
  };

  // ── Bookings ──────────────────────────────────────────────
  const addBooking = async (booking) => {
    const moveInDate = booking.biodata?.moveInDate || '';
    const duration = booking.biodata?.duration || '12';
    
    // Generate payments based on move-in date and duration
    const payments = generateMonthlyPayments(moveInDate, duration);
    
    // Jika pesanan langsung 'pending' (karena user baru bayar dan bukti bayarnya ada), 
    // maka tandai bulan pertama menunggu verifikasi
    if (booking.status === 'pending' && payments.length > 0) {
      payments[0] = {
        ...payments[0],
        paid: false,
        paidDate: null,
        pendingVerification: true,
        proofImage: booking.proofImage || null,
        note: booking.proofNote || '',
      };
    }

    const newBooking = {
      ...booking,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      monthlyPayments: payments,
    };
    const updated = [...bookings, newBooking];
    setBookings(updated);
    await AsyncStorage.setItem('bookings', JSON.stringify(updated));
    return newBooking;
  };

  const generateMonthlyPayments = (moveInDateStr, durationStr) => {
    const months = [];
    const duration = parseInt(durationStr, 10) || 12;
    const startDate = parseMoveInDate(moveInDateStr);

    for (let i = 0; i < duration; i++) {
      const d = new Date(startDate.getFullYear(), startDate.getMonth() + i, 1);
      months.push({
        month: d.toLocaleString('id-ID', { month: 'long', year: 'numeric' }),
        paid: false,
        paidDate: null,
        pendingVerification: false,
        proofImage: null,
        note: '',
      });
    }
    return months;
  };

  // Simulasi admin: setujui pesanan
  const approveBooking = async (bookingId) => {
    let updatedRooms = [...rooms];
    
    const updated = bookings.map(b => {
      if (b.id !== bookingId) return b;
      const mp = [...b.monthlyPayments];
      if (mp.length > 0) {
        mp[0] = {
          ...mp[0],
          paid: true,
          paidDate: new Date().toISOString(),
          pendingVerification: false,
        };
      }
      
      // Ubah status kamar menjadi penuh (available: false)
      if (b.rooms && b.rooms.length > 0) {
        b.rooms.forEach(bookedRoom => {
          updatedRooms = updatedRooms.map(r => 
            r.id === bookedRoom.id ? { ...r, available: false } : r
          );
        });
      }
      
      return { ...b, status: 'approved', monthlyPayments: mp };
    });
    
    setBookings(updated);
    await AsyncStorage.setItem('bookings', JSON.stringify(updated));
    
    setRooms(updatedRooms);
    await AsyncStorage.setItem('rooms', JSON.stringify(updatedRooms));
  };

  // User bayar bulan berikutnya → langsung tandai LUNAS (sudah upload bukti)
  const payNextMonth = async (bookingId, proofImage, note) => {
    const updated = bookings.map(b => {
      if (b.id !== bookingId) return b;
      const mp = [...b.monthlyPayments];
      // Cari bulan pertama yang belum lunas
      const unpaidIdx = mp.findIndex(m => !m.paid);
      if (unpaidIdx !== -1) {
        mp[unpaidIdx] = {
          ...mp[unpaidIdx],
          paid: false,
          paidDate: null,
          pendingVerification: true,
          proofImage: proofImage || null,
          note: note || '',
        };
      }
      return { ...b, monthlyPayments: mp };
    });
    setBookings(updated);
    await AsyncStorage.setItem('bookings', JSON.stringify(updated));
  };

  // Simulasi admin: setujui bayar bulanan
  const approveMonthPayment = async (bookingId, monthIndex) => {
    const updated = bookings.map(b => {
      if (b.id !== bookingId) return b;
      const mp = [...b.monthlyPayments];
      if (mp[monthIndex]) {
        mp[monthIndex] = {
          ...mp[monthIndex],
          paid: true,
          paidDate: new Date().toISOString(),
          pendingVerification: false,
        };
      }
      return { ...b, monthlyPayments: mp };
    });
    setBookings(updated);
    await AsyncStorage.setItem('bookings', JSON.stringify(updated));
  };

  const markMonthPaid = async (bookingId, monthIndex) => {
    const updated = bookings.map(b => {
      if (b.id !== bookingId) return b;
      const mp = [...b.monthlyPayments];
      mp[monthIndex] = {
        ...mp[monthIndex],
        paid: true,
        paidDate: new Date().toISOString(),
        pendingVerification: false,
      };
      return { ...b, monthlyPayments: mp };
    });
    setBookings(updated);
    await AsyncStorage.setItem('bookings', JSON.stringify(updated));
  };

  // Kamar aktif = booking TERBARU yang sudah approved/confirmed/active milik user yang sedang login
  const userApprovedBookings = bookings
    .filter(b => b.biodata?.email === user?.email)
    .filter(b => b.status === 'confirmed' || b.status === 'approved' || b.status === 'active')
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)); // terbaru duluan
  const activeRoom = userApprovedBookings[0]?.rooms?.[0] || null;
  const activeBookingId = userApprovedBookings[0]?.id || null;

  return (
    <AppContext.Provider value={{
      user, saveUser, logout, isLoading,
      cart, addToCart, removeFromCart, clearCart,
      bookings, addBooking, markMonthPaid,
      activeRoom, activeBookingId, approveBooking, payNextMonth, approveMonthPayment,
      rooms, updateRoom,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);