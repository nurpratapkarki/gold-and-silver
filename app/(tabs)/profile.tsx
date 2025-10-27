import { Text, View } from '@/components/Themed';
import Colors from '@/constants/Colors';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Link, router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, View as RNView, ScrollView, StyleSheet, TextInput, TouchableOpacity, RefreshControl, Alert } from 'react-native';
import { apiGet, apiSend } from '@/constants/api';
import { useAuth } from '@/components/AuthContext';

export default function ProfileScreen() {
  const { user, logout, accessToken } = useAuth();
  const [profile, setProfile] = useState({
    full_name: '',
    email: '',
    phone: '',
    province: '',
    district: '',
    municipality: '',
    ward_no: '',
    landmark: '',
  });

  const [orders, setOrders] = useState<any[]>([]);
  const [site, setSite] = useState<any | null>(null); // used for refresh only; no logo shown here

  useEffect(() => {
    (async () => {
      try {
        setSite(await apiGet('/site-info'));
      } catch { }
      try {
        const saved = await AsyncStorage.getItem('user/profile');
        if (saved) setProfile(JSON.parse(saved));
        else if (user) setProfile({
          full_name: user.full_name || '',
          email: user.email || '',
          phone: user.phone || '',
          province: user.province || '',
          district: user.district || '',
          municipality: user.municipality || '',
          ward_no: user.ward_no || '',
          landmark: user.landmark || '',
        });
      } catch { }
      try {
        const list = await apiGet('/orders/', {}, accessToken || undefined);
        setOrders(list);
      } catch { }
    })();
  }, [user?.id]);
  const [refreshing, setRefreshing] = useState(false);
  const onRefresh = async () => {
    setRefreshing(true);
    try { setSite(await apiGet('/site-info')); } catch { }
    try { const list = await apiGet('/orders/'); setOrders(list); } catch { }
    setRefreshing(false);
  };


  const saveProfile = async () => {
    try {
      // Save to backend
      if (user && accessToken) {
        await apiSend('PATCH', '/auth/me', profile, accessToken);
      }
      await AsyncStorage.setItem('user/profile', JSON.stringify(profile));
      Alert.alert('Profile updated', 'Your profile has been saved.');
    } catch (e) {
      console.warn(e);
      Alert.alert('Save failed', 'Could not update your profile.');
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.select({ ios: 'padding', android: undefined })} style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={styles.container} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}>
        <View style={styles.card}>
          <Text style={styles.name}>{profile.full_name || user?.full_name || 'Your Name'}</Text>
          <Text style={styles.email}>{profile.email || user?.email || 'email@example.com'}</Text>

        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Your Profile</Text>
          <TextInput style={styles.input} placeholder="Full name" placeholderTextColor="#888" value={profile.full_name} onChangeText={(v) => setProfile((p) => ({ ...p, full_name: v }))} />
          <TextInput style={styles.input} placeholder="Email" placeholderTextColor="#888" value={profile.email} keyboardType="email-address" onChangeText={(v) => setProfile((p) => ({ ...p, email: v }))} />
          <TextInput style={styles.input} placeholder="Phone" placeholderTextColor="#888" value={profile.phone} keyboardType="phone-pad" onChangeText={(v) => setProfile((p) => ({ ...p, phone: v }))} />
          <TextInput style={styles.input} placeholder="Province" placeholderTextColor="#888" value={profile.province} onChangeText={(v) => setProfile((p) => ({ ...p, province: v }))} />
          <TextInput style={styles.input} placeholder="District" placeholderTextColor="#888" value={profile.district} onChangeText={(v) => setProfile((p) => ({ ...p, district: v }))} />
          <TextInput style={styles.input} placeholder="Municipality" placeholderTextColor="#888" value={profile.municipality} onChangeText={(v) => setProfile((p) => ({ ...p, municipality: v }))} />
          <RNView style={{ flexDirection: 'row', gap: 10 }}>
            <TextInput style={[styles.input, { flex: 1 }]} placeholder="Ward No" placeholderTextColor="#888" value={profile.ward_no} onChangeText={(v) => setProfile((p) => ({ ...p, ward_no: v }))} />
            <TextInput style={[styles.input, { flex: 2 }]} placeholder="Nearest Landmark" placeholderTextColor="#888" value={profile.landmark} onChangeText={(v) => setProfile((p) => ({ ...p, landmark: v }))} />
          </RNView>

          <TouchableOpacity style={styles.primary} onPress={saveProfile}>
            <Text style={styles.primaryText}>Save Profile</Text>
          </TouchableOpacity>

          <Link href="/auth/change-password" asChild>
            <TouchableOpacity style={styles.secondary}>
              <Text style={styles.secondaryText}>Change Password</Text>
            </TouchableOpacity>
          </Link>
        </View>

        <View style={styles.card}>
          <TouchableOpacity style={styles.secondary} onPress={() => router.push('/addresses' as any)}>
            <Text style={styles.secondaryText}>Manage Addresses</Text>
          </TouchableOpacity>
          <Text style={styles.sectionTitle}>Recent Orders</Text>
          {orders.length === 0 ? (
            <Text style={{ color: '#666' }}>You have no orders yet.</Text>
          ) : (
            orders.map((o: any) => (
              <TouchableOpacity key={o.id} style={styles.orderRow} onPress={() => router.push({ pathname: '/orders/[id]', params: { id: String(o.id) } } as any)}>
                <Text style={styles.orderTitle}>Order #{o.id}</Text>
                <RNView style={{ marginLeft: 'auto', alignItems: 'flex-end' }}>

                  <Text style={styles.orderAmount}>Rs. {o.total_npr}</Text>
                  <Text style={styles.orderDate}>{new Date(o.created_at).toLocaleDateString()}</Text>
                </RNView>
              </TouchableOpacity>
            ))
          )}
          <TouchableOpacity style={styles.secondary} onPress={() => router.push('/(tabs)/orders' as any)}>
            <Text style={styles.secondaryText}>View all orders</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.secondary, { marginTop: 10 }]} onPress={async () => { try { await logout(); } catch { } router.replace('/auth/login'); }}>
            <Text style={styles.secondaryText}>Sign out</Text>
          </TouchableOpacity>

        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}


const styles = StyleSheet.create({
  container: { padding: 16, paddingBottom: 28 },
  card: { backgroundColor: '#fff', borderRadius: 12, borderWidth: 1, borderColor: '#eee', padding: 14, marginBottom: 12 },
  name: { fontWeight: '800', fontSize: 18, color: Colors.light.accentNavy },
  email: { marginTop: 4, color: '#666' },
  points: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999, backgroundColor: '#FFF3F6', color: '#5A2A2A', fontWeight: '800' },
  sectionTitle: { fontWeight: '700', color: Colors.light.accentNavy, marginBottom: 10 },
  orderRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8 },
  orderTitle: { fontWeight: '600', color: '#333' },
  orderAmount: { fontWeight: '800', color: Colors.light.primaryGoldDark },
  orderDate: { color: '#777', fontSize: 12 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 8 },
  rowLabel: { color: '#333' },
  input: { marginTop: 10, backgroundColor: '#fff', borderRadius: 10, borderWidth: 1, borderColor: '#eee', paddingHorizontal: 12, paddingVertical: 10, color: '#222' },
  primary: { marginTop: 14, backgroundColor: Colors.light.primaryGold, paddingVertical: 12, borderRadius: 12 },
  primaryText: { textAlign: 'center', fontWeight: '900', color: '#1B365D' },
  secondary: { marginTop: 10, borderWidth: 1, borderColor: '#EAE2CC', borderRadius: 12, paddingVertical: 12 },
  secondaryText: { textAlign: 'center', fontWeight: '800', color: Colors.light.accentNavy },
});

