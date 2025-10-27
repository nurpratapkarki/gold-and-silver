import { router } from 'expo-router';
import { Text, View } from '@/components/Themed';
import Colors from '@/constants/Colors';
import React, { useEffect, useState } from 'react';
import { Alert, View as RNView, ScrollView, StyleSheet, TextInput, TouchableOpacity } from 'react-native';
import { useCart } from '@/components/CartContext';

export default function CartScreen() {
  const { cart, currentCoupon, updateItem, removeItem, refresh } = useCart();
  const [coupon, setCoupon] = useState('');

  // Sync with context when it changes
  useEffect(() => {
    setCoupon(currentCoupon);
  }, [currentCoupon]);

  useEffect(() => {
    if (coupon !== currentCoupon) {
      refresh(coupon).catch(() => { });
    }
  }, [coupon]);

  if (!cart) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <Text>Sign in to view your cart.</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {cart.items.map(({ id, product, qty, lineTotal }) => (
        <View key={id} style={styles.row}>
          <RNView style={{ flex: 1 }}>
            <Text style={styles.name}>{product.name}</Text>
            <Text style={styles.muted}>Qty: {qty}</Text>
          </RNView>
          <RNView style={styles.qtyWrap}>
            <TouchableOpacity style={styles.qtyBtn} onPress={() => updateItem(id, { qty: Math.max(1, qty - 1) })}>
              <Text>-</Text>
            </TouchableOpacity>
            <Text>{qty}</Text>
            <TouchableOpacity style={styles.qtyBtn} onPress={() => updateItem(id, { qty: qty + 1 })}>
              <Text>+</Text>
            </TouchableOpacity>
          </RNView>
          <Text style={styles.price}>Rs. {lineTotal.toFixed(0)}</Text>
          <TouchableOpacity style={styles.deleteBtn} onPress={() => removeItem(id)}>
            <Text style={styles.deleteText}>×</Text>
          </TouchableOpacity>
        </View>
      ))}

      <View style={styles.coupon}>
        <TextInput
          value={coupon}
          onChangeText={(text) => {
            setCoupon(text);
          }}
          placeholder="Coupon code (e.g., SAVE10)"
          placeholderTextColor="#888"
          style={styles.couponInput}
        />
        <TouchableOpacity style={styles.applyBtn} onPress={() => {
        
          refresh(coupon).then(() => {
            Alert.alert('Coupon', cart.discount > 0 ? `Applied ${cart.discount} off.` : 'No discount with this code.');
          }).catch(() => {
            Alert.alert('Error', 'Failed to apply coupon');
          });
        }}>
          <Text style={styles.applyText}>Apply</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.summary}>
        <Row label="Subtotal" value={cart.subtotal} />
        <Row label="Discount" value={-cart.discount} />
        <Row label="Total" value={cart.total} bold />
      </View>

      <TouchableOpacity style={styles.checkoutBtn} onPress={() => router.push({ pathname: '/checkout' })}>
        <Text style={styles.checkoutText}>Checkout</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

function Row({ label, value, bold }: { label: string; value: number; bold?: boolean }) {
  return (
    <View style={styles.sumRow}>
      <Text style={[styles.sumLabel, bold && styles.bold]}>{label}</Text>
      <Text style={[styles.sumVal, bold && styles.bold]}>Rs. {value.toFixed(0)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, paddingBottom: 28 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#fff', borderWidth: 1, borderColor: '#eee', padding: 12, borderRadius: 12, marginBottom: 12 },
  name: { fontWeight: '700', color: Colors.light.accentNavy },
  muted: { color: '#666' },
  qtyWrap: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  qtyBtn: { width: 28, height: 28, borderRadius: 6, backgroundColor: '#f2f2f2', alignItems: 'center', justifyContent: 'center' },
  price: { fontWeight: '700', color: Colors.light.primaryGoldDark },
  deleteBtn: { width: 32, height: 32, borderRadius: 16, backgroundColor: '#ff4444', alignItems: 'center', justifyContent: 'center', marginLeft: 8 },
  deleteText: { color: '#fff', fontWeight: 'bold', fontSize: 18 },
  coupon: { flexDirection: 'row', gap: 10, marginTop: 8, alignItems: 'center', justifyContent: 'center' },
  couponInput: { flex: 1, backgroundColor: '#fff', borderColor: '#eee', borderWidth: 1, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, color: '#222' },
  applyBtn: { paddingHorizontal: 16, borderRadius: 10, backgroundColor: Colors.light.primaryGold, paddingVertical: 10 },
  applyText: { color: '#1B365D', fontWeight: '700' },
  summary: { marginTop: 16, backgroundColor: '#fff', borderWidth: 1, borderColor: '#eee', borderRadius: 12, padding: 12 },
  sumRow: { flexDirection: 'row', justifyContent: 'space-between', marginVertical: 4 },
  sumLabel: { color: '#555' },
  sumVal: { color: Colors.light.accentNavy },
  bold: { fontWeight: '800', color: Colors.light.accentNavy },
  checkoutBtn: { marginTop: 14, backgroundColor: Colors.light.success, paddingVertical: 14, borderRadius: 12 },
  checkoutText: { textAlign: 'center', color: '#083B2B', fontWeight: '800' },
})

