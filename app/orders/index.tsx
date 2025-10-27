import { Text } from '@/components/Themed';
import Colors from '@/constants/Colors';
import { apiGet } from '@/constants/api';
import { router } from 'expo-router';
import React from 'react';
import { ScrollView, StyleSheet, TouchableOpacity, View as RNView, RefreshControl } from 'react-native';
import { useAuth } from '@/components/AuthContext';

export default function OrdersScreen() {
  const { user, accessToken, ready } = useAuth();
  const [orders, setOrders] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [refreshing, setRefreshing] = React.useState(false);

  const load = async () => {
    setLoading(true);
    try { setOrders(await apiGet('/orders/', {}, accessToken || undefined)); } catch { }
    finally { setLoading(false); }
  };

  React.useEffect(() => {
    if (!ready) return;
    if (!user) { router.replace('/auth/login'); return; }
    load();
  }, [ready, user]);

  const onRefresh = async () => {
    setRefreshing(true);
    try { await load(); } finally { setRefreshing(false); }
  };

  return (
    <ScrollView contentContainerStyle={styles.container} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}>
      <Text style={styles.title}>My Orders</Text>

      {loading ? <Text>Loading...</Text> : null}

      {orders.length === 0 ? (
        <Text style={{ color: '#666' }}>No orders yet.</Text>
      ) : orders.map((o) => (
        <TouchableOpacity key={o.id} style={styles.row} onPress={() => router.push({ pathname: '/orders/[id]', params: { id: String(o.id) } } as any)}>
          <RNView>
            <Text style={styles.orderTitle}>Order #{o.id}</Text>
            <Text style={styles.orderSub}>{new Date(o.created_at).toLocaleString()} • {o.status.toUpperCase()}</Text>
          </RNView>
          <Text style={styles.amount}>Rs. {o.total_npr}</Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, paddingBottom: 28 },
  title: { fontSize: 20, fontWeight: '900', color: Colors.light.accentNavy, marginBottom: 12 },
  row: { backgroundColor: '#fff', borderRadius: 12, borderWidth: 1, borderColor: '#eee', padding: 14, marginBottom: 10, flexDirection: 'row', alignItems: 'center' },
  orderTitle: { fontWeight: '800', color: Colors.light.accentNavy },
  orderSub: { color: '#777', marginTop: 4 },
  amount: { marginLeft: 'auto', fontWeight: '900', color: Colors.light.primaryGoldDark },
});
