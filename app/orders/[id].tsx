import { Text, View } from '@/components/Themed';
import Colors from '@/constants/Colors';
import { apiGet } from '@/constants/api';
import { useLocalSearchParams, router } from 'expo-router';
import React from 'react';
import { ScrollView, StyleSheet, TouchableOpacity, View as RNView } from 'react-native';
import { useAuth } from '@/components/AuthContext';

export default function OrderDetailScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { user, accessToken, ready } = useAuth();
  const [order, setOrder] = React.useState<any | null>(null);

  React.useEffect(() => {
    if (!ready) return;
    if (!user) { router.replace('/auth/login'); return; }
    if (!id) return;
    (async () => {
      try { setOrder(await apiGet(`/orders/${id}/`, {}, accessToken || undefined)); } catch { }
    })();
  }, [id, ready, user]);

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Order #{id}</Text>

      {!order ? <Text>Loading...</Text> : (
        <>
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Summary</Text>
            <RNView style={styles.row}><Text style={styles.muted}>Status</Text><Text style={styles.value}>{order.status.toUpperCase()}</Text></RNView>
            <RNView style={styles.row}><Text style={styles.muted}>Payment</Text><Text style={styles.value}>{order.payment_method.toUpperCase()}</Text></RNView>
            <RNView style={styles.row}><Text style={styles.muted}>Subtotal</Text><Text style={styles.value}>Rs. {order.total_npr + order.discount_npr}</Text></RNView>
            <RNView style={styles.row}><Text style={styles.muted}>Discount</Text><Text style={styles.value}>- Rs. {order.discount_npr}</Text></RNView>
            <RNView style={styles.row}><Text style={styles.total}>Total</Text><Text style={styles.total}>Rs. {order.total_npr}</Text></RNView>
          </View>

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Items</Text>
            {order.items.map((it: any) => (
              <RNView key={it.id} style={styles.itemRow}>
                <Text style={styles.itemName}>{it.product?.name}</Text>
                <Text style={styles.itemQty}>x{it.qty}</Text>
                <Text style={styles.itemPrice}>Rs. {it.price_npr}</Text>
              </RNView>
            ))}
          </View>

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Delivery</Text>
            <Text style={styles.value}>{order.full_name}{order.phone ? ` • ${order.phone}` : ''}</Text>
            <Text style={styles.muted}>{order.address1}</Text>
            {!!order.address2 && <Text style={styles.muted}>{order.address2}</Text>}
            <Text style={styles.muted}>{order.city} {order.postal_code}</Text>
          </View>

          <TouchableOpacity style={styles.primary} onPress={() => router.replace('/(tabs)/home')}>
            <Text style={styles.primaryText}>Back to Home</Text>
          </TouchableOpacity>
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, paddingBottom: 28 },
  title: { fontSize: 20, fontWeight: '900', color: Colors.light.accentNavy, marginBottom: 12 },
  card: { backgroundColor: '#fff', borderRadius: 12, borderWidth: 1, borderColor: '#eee', padding: 12, marginBottom: 12 },
  sectionTitle: { fontWeight: '800', color: Colors.light.accentNavy, marginBottom: 8 },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  muted: { color: '#666' },
  value: { color: Colors.light.accentNavy, fontWeight: '700' },
  total: { color: Colors.light.primaryGoldDark, fontWeight: '900' },
  itemRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  itemName: { flex: 1, fontWeight: '600', color: Colors.light.accentNavy },
  itemQty: { color: '#777', marginHorizontal: 8 },
  itemPrice: { fontWeight: '800', color: Colors.light.primaryGoldDark },
  primary: { marginTop: 10, backgroundColor: Colors.light.primaryGold, paddingVertical: 14, borderRadius: 12 },
  primaryText: { textAlign: 'center', fontWeight: '900', color: '#1B365D' },
});
