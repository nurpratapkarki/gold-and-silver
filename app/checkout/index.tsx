import { Text, View } from '@/components/Themed';
import Colors from '@/constants/Colors';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import React from 'react';
import { View as RNView, ScrollView, StyleSheet, TextInput, TouchableOpacity } from 'react-native';
import { useCart } from '@/components/CartContext';
import { useAuth } from '@/components/AuthContext';
import { apiGet } from '@/constants/api';

export default function CheckoutScreen() {
  const { cart } = useCart();
  const { user, accessToken } = useAuth();
  const subtotal = cart?.subtotal ?? 0;
  const discount = cart?.discount ?? 0;
  const total = cart?.total ?? 0;

  const [addr, setAddr] = React.useState({
    full_name: '',
    phone: '',
    province: '',
    district: '',
    municipality: '',
    ward_no: '',
    landmark: '',
  });

  React.useEffect(() => {
    (async () => {
      try {
        const res = await apiGet('/addresses/?default=1', {}, accessToken || undefined);
        if (Array.isArray(res) && res.length > 0) {
          setAddr(res[0]);
          return;
        }
      } catch { }
      if (user) {
        setAddr({
          full_name: user.full_name || '',
          phone: user.phone || '',
          province: user.province || '',
          district: user.district || '',
          municipality: user.municipality || '',
          ward_no: user.ward_no || '',
          landmark: user.landmark || '',
        });
      } else {
        try {
          const savedAddr = await AsyncStorage.getItem('checkout/address');
          if (savedAddr) {
            setAddr(JSON.parse(savedAddr));
          }
        } catch { }
      }
    })();
  }, [user, accessToken]);

  const continueToPayment = async () => {
    try { await AsyncStorage.setItem('checkout/address', JSON.stringify(addr)); } catch { }
    router.push('/checkout/payment');
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Checkout</Text>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Order Summary</Text>
        {cart?.items?.map(({ product, qty, lineTotal }) => (
          <RNView key={product.id} style={styles.row}>
            <Text style={styles.name} numberOfLines={1}>{product.name}</Text>
            <Text style={styles.muted}>x{qty}</Text>
            <Text style={styles.price}>Rs. {lineTotal.toFixed(0)}</Text>
          </RNView>
        ))}
        <RNView style={styles.sumRow}>
          <Text style={styles.muted}>Subtotal</Text>
          <Text style={styles.bold}>Rs. {subtotal.toFixed(0)}</Text>
        </RNView>
        {discount > 0 && (
          <RNView style={styles.sumRow}>
            <Text style={styles.muted}>Discount</Text>
            <Text style={[styles.bold, { color: Colors.light.success }]}>-Rs. {discount.toFixed(0)}</Text>
          </RNView>
        )}
        <RNView style={[styles.sumRow, styles.totalRow]}>
          <Text style={[styles.bold, styles.totalText]}>Total</Text>
          <Text style={[styles.bold, styles.totalText, styles.totalPrice]}>Rs. {total.toFixed(0)}</Text>
        </RNView>
      </View>

      <View style={[styles.card, { marginTop: 12 }]}>
        <Text style={styles.cardTitle}>Delivery Address</Text>
        <TextInput style={styles.input} placeholder="Full name" placeholderTextColor="#888" value={addr.full_name} onChangeText={(v) => setAddr((a) => ({ ...a, full_name: v }))} />
        <TextInput style={styles.input} placeholder="Phone" placeholderTextColor="#888" keyboardType="phone-pad" value={addr.phone} onChangeText={(v) => setAddr((a) => ({ ...a, phone: v }))} />
        <TextInput style={styles.input} placeholder="Province" placeholderTextColor="#888" value={addr.province} onChangeText={(v) => setAddr((a) => ({ ...a, province: v }))} />
        <TextInput style={styles.input} placeholder="District" placeholderTextColor="#888" value={addr.district} onChangeText={(v) => setAddr((a) => ({ ...a, district: v }))} />
        <TextInput style={styles.input} placeholder="Municipality" placeholderTextColor="#888" value={addr.municipality} onChangeText={(v) => setAddr((a) => ({ ...a, municipality: v }))} />
        <RNView style={{ flexDirection: 'row', gap: 10 }}>
          <TextInput style={[styles.input, { flex: 1 }]} placeholder="Ward No" placeholderTextColor="#888" value={addr.ward_no} onChangeText={(v) => setAddr((a) => ({ ...a, ward_no: v }))} />
          <TextInput style={[styles.input, { flex: 2 }]} placeholder="Nearest Landmark" placeholderTextColor="#888" value={addr.landmark} onChangeText={(v) => setAddr((a) => ({ ...a, landmark: v }))} />
        </RNView>
      </View>

      <TouchableOpacity style={[styles.primary, { backgroundColor: Colors.light.silver }]} onPress={() => router.push('/addresses')}>
        <Text style={[styles.primaryText, { color: '#1B365D' }]}>Manage addresses</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.primary} onPress={continueToPayment}>
        <Text style={styles.primaryText}>Select Payment Method</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, paddingBottom: 28 },
  title: { fontSize: 20, fontWeight: '900', color: Colors.light.accentNavy, marginBottom: 12 },
  card: { backgroundColor: '#fff', borderRadius: 12, borderWidth: 1, borderColor: '#eee', padding: 12 },
  cardTitle: { fontWeight: '800', color: Colors.light.accentNavy, marginBottom: 8 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 },
  name: { flex: 1, fontWeight: '600', color: Colors.light.accentNavy },
  muted: { color: '#666' },
  price: { marginLeft: 'auto', fontWeight: '700', color: Colors.light.primaryGoldDark },
  sumRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 },
  bold: { fontWeight: '800', color: Colors.light.accentNavy },
  totalRow: {
    borderTopWidth: 1,
    borderTopColor: '#eee',
    marginTop: 8,
    paddingTop: 8
  },
  totalText: {
    fontSize: 16
  },
  totalPrice: {
    color: Colors.light.primaryGoldDark
  },
  primary: { marginTop: 16, backgroundColor: Colors.light.primaryGold, paddingVertical: 14, borderRadius: 12 },
  primaryText: { textAlign: 'center', fontWeight: '900', color: '#1B365D' },
  input: { marginTop: 10, backgroundColor: '#fff', borderRadius: 10, borderWidth: 1, borderColor: '#eee', paddingHorizontal: 12, paddingVertical: 10, color: '#222' },
});