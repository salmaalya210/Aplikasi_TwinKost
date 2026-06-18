import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { ActivityIndicator, View } from 'react-native';
import { useApp } from '../AppContext';
import { COLORS } from '../constants/Theme';

import LoginScreen       from '../screens/LoginScreen';
import RegisterScreen    from '../screens/RegisterScreen';
import HomeScreen        from '../screens/HomeScreen';
import RoomDetailScreen  from '../screens/RoomDetailScreen';
import CartScreen        from '../screens/CartScreen';
import BiodataScreen     from '../screens/BiodataScreen';
import PaymentScreen     from '../screens/PaymentScreen';
import PaymentProofScreen from '../screens/PaymentProofScreen';
import ProfilScreen      from '../screens/ProfilScreen';
import MyBookingScreen   from '../screens/MyBookingScreen';
import MapScreen         from '../screens/MapScreen';
import AdminDashboard    from '../screens/AdminDashboard';
import AdminManageRoomScreen from '../screens/AdminManageRoomScreen';
import AdminUserListScreen   from '../screens/AdminUserListScreen';
import AdminPaymentScreen    from '../screens/AdminPaymentScreen';

const Stack = createStackNavigator();

export default function AppNavigator() {
  const { user, isLoading } = useApp();

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.canvas }}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  // Tentukan rute awal secara dinamis saat aplikasi pertama kali dimuat
  const initialRoute = user ? (user.role === 'admin' ? 'AdminDashboard' : 'Home') : 'Login';

  return (
    <NavigationContainer>
      <Stack.Navigator 
        initialRouteName={initialRoute}
        screenOptions={{ headerShown: false, cardStyle: { backgroundColor: COLORS.canvas } }}
      >
        <Stack.Screen name="Login"          component={LoginScreen} />
        <Stack.Screen name="AdminDashboard" component={AdminDashboard} />
        <Stack.Screen name="AdminManageRoom" component={AdminManageRoomScreen} />
        <Stack.Screen name="AdminUserList"   component={AdminUserListScreen} />
        <Stack.Screen name="AdminPayment"    component={AdminPaymentScreen} />
        <Stack.Screen name="Register"       component={RegisterScreen} />
        <Stack.Screen name="Home"         component={HomeScreen} />
        <Stack.Screen name="RoomDetail"   component={RoomDetailScreen} />
        <Stack.Screen name="Cart"         component={CartScreen} />
        <Stack.Screen name="Biodata"      component={BiodataScreen} />
        <Stack.Screen name="Payment"      component={PaymentScreen} />
        <Stack.Screen name="PaymentProof" component={PaymentProofScreen} />
        <Stack.Screen name="Profil"       component={ProfilScreen} />
        <Stack.Screen name="MyBooking"    component={MyBookingScreen} />
        <Stack.Screen name="Map"          component={MapScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}