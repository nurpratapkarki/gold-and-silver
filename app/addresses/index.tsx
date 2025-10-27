import React, { useEffect, useState } from 'react';
import { Alert, FlatList, StyleSheet, TextInput, TouchableOpacity, View as RNView } from 'react-native';
import { Text, View } from '@/components/Themed';
import Colors from '@/constants/Colors';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import { useAuth } from '@/components/AuthContext';
import { apiGet, apiSend } from '@/constants/api';

type Address = {
  id: string;
  fullName: string;
  phone: string;
  address1: string;
  address2?: string;
  city: string;
  postalCode: string;
  isDefault?: boolean;
};

const mapServerToLocal = (x: any): Address => ({
  id: String(x.id),
  fullName: x.full_name,
  phone: x.phone || '',
  address1: x.address1,
  address2: x.address2 || '',
  city: x.city,
  postalCode: x.postal_code || '',
  isDefault: !!x.is_default,
});

export default function AddressManager() {
  const [addresses, setAddresses] = useState<Address[]>([]);
  const { accessToken } = useAuth();
  const serverMode = !!accessToken;

  const [form, setForm] = useState<Address>({ id: '', fullName: '', phone: '', address1: '', address2: '', city: '', postalCode: '' });

  useEffect(() => {
    (async () => {
      if (serverMode) {
        try { const list = await apiGet('/addresses/', {}, accessToken!); setAddresses((list || []).map(mapServerToLocal)); } catch { }
      } else {
        try { const s = await AsyncStorage.getItem('user/addresses'); if (s) setAddresses(JSON.parse(s)); } catch { }
      }
    })();
  }, [serverMode, accessToken]);

  const persist = async (list: Address[]) => {
    setAddresses(list);
    if (!serverMode) {
      try { await AsyncStorage.setItem('user/addresses', JSON.stringify(list)); } catch { }
    }
  };

  const refreshServer = async () => {
    if (!serverMode) return;
    try { const list = await apiGet('/addresses/', {}, accessToken!); setAddresses((list || []).map(mapServerToLocal)); } catch { }
  };


  const add = async () => {
    if (serverMode) { router.push('/addresses/new'); return; }
    if (!form.fullName || !form.phone || !form.address1 || !form.city || !form.postalCode) {
      Alert.alert('Missing info', 'Please fill all required fields.');
      return;
    }
    const id = `addr_${Date.now()}`;
    const entry: Address = { ...form, id, isDefault: addresses.length === 0 };
    await persist([entry, ...addresses]);
    setForm({ id: '', fullName: '', phone: '', address1: '', address2: '', city: '', postalCode: '' });
  };

  const remove = async (id: string) => {
    if (serverMode) {
      try { await apiSend('DELETE', `/addresses/${id}/`, undefined, accessToken!); await refreshServer(); } catch { }
      return;
    }
    const next = addresses.filter((a) => a.id !== id);
    if (next.length > 0 && !next.some((a) => a.isDefault)) next[0].isDefault = true;
    await persist(next);
  };

  const setDefault = async (id: string) => {
    if (serverMode) {
      try { await apiSend('PATCH', `/addresses/${id}/`, { is_default: true }, accessToken!); await refreshServer(); } catch { }
      return;
    }
    await persist(addresses.map((a) => ({ ...a, isDefault: a.id === id })));
  };

  const useForCheckout = async (addr: Address) => {
    try { await AsyncStorage.setItem('checkout/address', JSON.stringify(addr)); } catch { }
    Alert.alert('Address selected', 'This address will be used at checkout.');
    router.back();
  };

  const renderItem = ({ item }: { item: Address }) => (
    <View style={styles.row}>
      <RNView style={{ flex: 1 }}>
        <Text style={styles.name}>{item.fullName}{item.isDefault ? ' (Default)' : ''}</Text>
        <Text style={styles.muted}>{item.phone}</Text>
        <Text style={styles.muted}>{item.address1}</Text>
        {item.address2 ? <Text style={styles.muted}>{item.address2}</Text> : null}
        <Text style={styles.muted}>{item.city} {item.postalCode}</Text>
      </RNView>
      <RNView style={{ gap: 8 }}>
        <TouchableOpacity style={styles.smallBtn} onPress={() => setDefault(item.id)}>
          <Text style={styles.smallBtnText}>Set Default</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.smallBtn} onPress={() => useForCheckout(item)}>
          <Text style={styles.smallBtnText}>Use</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.smallBtn, { backgroundColor: '#FFE5E5' }]} onPress={() => remove(item.id)}>
          <Text style={[styles.smallBtnText, { color: '#9A0000' }]}>Delete</Text>
        </TouchableOpacity>
      </RNView>
    </View>
  );

  return (
    <FlatList
      contentContainerStyle={styles.container}
      data={addresses}
      keyExtractor={(a) => a.id}
      renderItem={renderItem}
      ListHeaderComponent={
        serverMode ? (
          <View style={styles.card}>
            <TouchableOpacity style={styles.primary} onPress={add}>
              <Text style={styles.primaryText}>Add Address</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Add Address</Text>
            <TextInput style={styles.input} placeholder="Full name" placeholderTextColor="#888" value={form.fullName} onChangeText={(v) => setForm({ ...form, fullName: v })} />
            <TextInput style={styles.input} placeholder="Phone" placeholderTextColor="#888" keyboardType="phone-pad" value={form.phone} onChangeText={(v) => setForm({ ...form, phone: v })} />
            <TextInput style={styles.input} placeholder="Address line 1" placeholderTextColor="#888" value={form.address1} onChangeText={(v) => setForm({ ...form, address1: v })} />
            <TextInput style={styles.input} placeholder="Address line 2" placeholderTextColor="#888" value={form.address2} onChangeText={(v) => setForm({ ...form, address2: v })} />
            <RNView style={{ flexDirection: 'row', gap: 10 }}>
              <TextInput style={[styles.input, { flex: 1 }]} placeholder="City" placeholderTextColor="#888" value={form.city} onChangeText={(v) => setForm({ ...form, city: v })} />
              <TextInput style={[styles.input, { width: 120 }]} placeholder="Postal code" placeholderTextColor="#888" value={form.postalCode} onChangeText={(v) => setForm({ ...form, postalCode: v })} />
            </RNView>
            <TouchableOpacity style={styles.primary} onPress={add}>
              <Text style={styles.primaryText}>Add Address</Text>
            </TouchableOpacity>
          </View>
        )
      }
      ListEmptyComponent={<Text style={{ textAlign: 'center', color: '#666' }}>No addresses yet.</Text>}
    />
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, paddingBottom: 28 },
  card: { backgroundColor: '#fff', borderRadius: 12, borderWidth: 1, borderColor: '#eee', padding: 14, marginBottom: 12 },
  sectionTitle: { fontWeight: '700', color: Colors.light.accentNavy, marginBottom: 10 },
  input: { marginTop: 10, backgroundColor: '#fff', borderRadius: 10, borderWidth: 1, borderColor: '#eee', paddingHorizontal: 12, paddingVertical: 10, color: '#222' },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, backgroundColor: '#fff', borderWidth: 1, borderColor: '#eee', padding: 12, borderRadius: 12, marginBottom: 12 },
  name: { fontWeight: '700', color: Colors.light.accentNavy },
  muted: { color: '#666' },
  smallBtn: { backgroundColor: '#F2F2F2', paddingHorizontal: 10, paddingVertical: 8, borderRadius: 8 },
  smallBtnText: { color: '#1B365D', fontWeight: '700' },
  primary: { marginTop: 12, backgroundColor: Colors.light.primaryGold, paddingVertical: 12, borderRadius: 12 },
  primaryText: { textAlign: 'center', fontWeight: '900', color: '#1B365D' },
});

