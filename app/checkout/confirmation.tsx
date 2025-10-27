import { Text, View } from '@/components/Themed';
import Colors from '@/constants/Colors';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { StyleSheet, TouchableOpacity } from 'react-native';

export default function OrderConfirmationScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const [addr, setAddr] = useState<any>(null);
  useEffect(() => {
    (async () => {
      try { const s = await AsyncStorage.getItem('checkout/address'); if (s) setAddr(JSON.parse(s)); } catch { }
    })();
  }, []);
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Order Confirmed</Text>
      <Text style={styles.sub}>Thank you! Your order has been placed successfully.</Text>
      <Text style={styles.orderId}>Order ID: #{id}</Text>
      {addr && (
        <View style={{ marginTop: 14, alignItems: 'center' }}>
          <Text style={{ fontWeight: '700', color: Colors.light.accentNavy }}>Delivering to</Text>
          <Text style={{ marginTop: 4 }}>{addr.fullName}{addr.phone ? ` • ${addr.phone}` : ''}</Text>
          <Text style={{ color: '#555' }}>{addr.address1}</Text>
          {addr.address2 ? <Text style={{ color: '#555' }}>{addr.address2}</Text> : null}
          <Text style={{ color: '#555' }}>{addr.city} {addr.postalCode}</Text>
        </View>
      )}
      {!!id && (
        <TouchableOpacity style={styles.primary} onPress={() => router.replace({ pathname: '/orders/[id]', params: { id: String(id) } } as any)}>
          <Text style={styles.primaryText}>View Order</Text>
        </TouchableOpacity>
      )}
      <TouchableOpacity style={styles.primary} onPress={() => router.replace('/(tabs)/home')}>
        <Text style={styles.primaryText}>Continue Shopping</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 20 },
  title: { fontSize: 22, fontWeight: '900', color: Colors.light.accentNavy },
  sub: { marginTop: 8, color: '#555', textAlign: 'center' },
  orderId: { marginTop: 12, fontWeight: '800', color: Colors.light.primaryGoldDark },
  primary: { marginTop: 20, backgroundColor: Colors.light.primaryGold, paddingVertical: 14, paddingHorizontal: 18, borderRadius: 12 },
  primaryText: { textAlign: 'center', fontWeight: '900', color: '#1B365D' },
});

