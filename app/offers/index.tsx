import { Text, View } from '@/components/Themed';
import Colors from '@/constants/Colors';
import { apiGet } from '@/constants/api';
import { Link } from 'expo-router';
import React from 'react';
import { ScrollView, StyleSheet, TouchableOpacity, RefreshControl } from 'react-native';

export default function OffersScreen() {
  const [offers, setOffers] = React.useState<any[]>([]);
  const [refreshing, setRefreshing] = React.useState(false);

  const load = async () => {
    try {
      const r = await apiGet('/offers');
      setOffers(r.offers || []);
    } catch {}
  };

  React.useEffect(() => { load(); }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    try { await load(); } finally { setRefreshing(false); }
  };

  return (
    <ScrollView contentContainerStyle={styles.container} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}> 
      <Text style={styles.title}>Offers</Text>
      {offers.length === 0 ? (
        <Text style={{ color: '#666' }}>No active offers right now.</Text>
      ) : offers.map((o) => (
        <View key={o.code} style={styles.card}>
          <Text style={styles.code}>{o.code}</Text>
          {!!o.description && <Text style={styles.desc}>{o.description}</Text>}
          <Text style={styles.savings}>
            {o.percent ? `${o.percent}% off` : ''} {o.flatNpr ? `Rs. ${o.flatNpr} off` : ''}
          </Text>
        </View>
      ))}

      <Link href="/(tabs)/home" asChild>
        <TouchableOpacity style={styles.cta}>
          <Text style={styles.ctaText}>Shop now</Text>
        </TouchableOpacity>
      </Link>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, paddingBottom: 28 },
  title: { fontSize: 20, fontWeight: '900', color: Colors.light.accentNavy, marginBottom: 12 },
  card: { backgroundColor: '#fff', borderRadius: 12, borderWidth: 1, borderColor: '#eee', padding: 14, marginBottom: 10 },
  code: { fontWeight: '900', color: Colors.light.primaryGoldDark },
  desc: { marginTop: 6, color: '#555' },
  savings: { marginTop: 6, color: Colors.light.accentNavy, fontWeight: '700' },
  cta: { marginTop: 20, backgroundColor: Colors.light.primaryGold, paddingVertical: 12, borderRadius: 12 },
  ctaText: { textAlign: 'center', color: '#1B365D', fontWeight: '900' },
});

