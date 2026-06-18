import 'react-native-url-polyfill/auto';
import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';

// TODO: Ganti URL dan ANON KEY di bawah ini dengan milikmu sendiri
// Kamu bisa menemukannya di dashboard Supabase -> Project Settings -> API
const supabaseUrl = 'https://wcozyouuhbcoheygkrqp.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Indjb3p5b3V1aGJjb2hleWdrcnFwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODE0ODg4NjIsImV4cCI6MjA5NzA2NDg2Mn0.VOplcBQgLDgM7fu7cn_c_J0kX5QuO_XPFZZz4wDhTKo';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage, // Menyimpan sesi login (auth) di AsyncStorage agar tidak logout saat app ditutup
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
