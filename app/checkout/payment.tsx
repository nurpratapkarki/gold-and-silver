import { Text, View } from '@/components/Themed';
import Colors from '@/constants/Colors';
import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, TouchableOpacity, View as RNView } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { apiGet, apiSend, API_BASE } from '@/constants/api';
import { useAuth } from '@/components/AuthContext';
import { useCart } from '@/components/CartContext';

const METHODS = [
  { key: 'cod', label: 'Cash on Delivery' },
] as const;

type MethodKey = typeof METHODS[number]['key'];

export default function PaymentMethodScreen() {
  const { accessToken, user, ready } = useAuth();
  const { cart, currentCoupon } = useCart();

  useEffect(() => {
    if (!ready) return;
    if (!user) router.replace('/auth/login');
  }, [ready, user]);

  const [method, setMethod] = useState<MethodKey>('cod');

  const placeOrder = async () => {
    try {
      if (!accessToken) { alert('Please sign in again.'); router.replace('/auth/login'); return; }
      const addrStr = await AsyncStorage.getItem('checkout/address');
      const addr = addrStr ? JSON.parse(addrStr) : null;
      let payload: any = addr || {};
      if (!addr) {
        try {
          const def = await apiGet('/addresses/?default=1', {}, accessToken);
          if (Array.isArray(def) && def.length > 0) payload = { address_id: def[0].id };
        } catch { }
      }

      // Include coupon code if available
      if (cart?.discount && cart.discount > 0 && currentCoupon) {
        payload.coupon = currentCoupon;
       
      }

     
      const res = await apiSend('POST', '/orders/checkout', payload, accessToken);
      const id = res?.id;
      router.replace({ pathname: '/checkout/confirmation', params: { id: String(id) } });
    } catch (e) {
      console.warn(e);
      alert('Could not place the order. Please try again.');
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Payment Method</Text>

      <View style={styles.card}>
        {METHODS.map((m) => (
          <TouchableOpacity key={m.key} style={[styles.option, method === m.key && styles.optionActive]} onPress={() => setMethod(m.key)}>
            <RNView style={[styles.radio, method === m.key && styles.radioActive]} />
            <Text style={[styles.optionText, method === m.key && styles.optionTextActive]}>{m.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity style={styles.primary} onPress={placeOrder}>
        <Text style={styles.primaryText}>Place Order</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, paddingBottom: 28 },
  title: { fontSize: 20, fontWeight: '900', color: Colors.light.accentNavy, marginBottom: 12 },
  card: { backgroundColor: '#fff', borderRadius: 12, borderWidth: 1, borderColor: '#eee', padding: 8 },
  option: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, borderRadius: 10 },
  optionActive: { backgroundColor: '#FFF8E6' },
  radio: { width: 18, height: 18, borderRadius: 999, borderWidth: 2, borderColor: '#ccc' },
  radioActive: { borderColor: Colors.light.primaryGold, backgroundColor: Colors.light.primaryGold + '55' },
  optionText: { color: '#444' },
  optionTextActive: { color: Colors.light.accentNavy, fontWeight: '700' },
  primary: { marginTop: 16, backgroundColor: Colors.light.primaryGold, paddingVertical: 14, borderRadius: 12 },
  primaryText: { textAlign: 'center', fontWeight: '900', color: '#1B365D' },
});

