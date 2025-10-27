import ProductCard, { ApiProduct } from '@/components/ProductCard';
import RatesWidget from '@/components/RatesWidget';
import { Text, View } from '@/components/Themed';
import Colors from '@/constants/Colors';
import { apiGet } from '@/constants/api';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { Link, router } from 'expo-router';
import React from 'react';
import { View as RNView, ScrollView, StyleSheet, TextInput, TouchableOpacity, RefreshControl } from 'react-native';

export default function HomeScreen() {
  const [items, setItems] = React.useState<ApiProduct[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [query, setQuery] = React.useState('');
  const [filterMetal, setFilterMetal] = React.useState<'all' | 'gold' | 'silver'>('all');
  const [site, setSite] = React.useState<any | null>(null);
  const [showRates, setShowRates] = React.useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const [list, info] = await Promise.all([
        apiGet('/products/'),
        apiGet('/site-info').catch(() => null),
      ]);
      setItems(list);
      setSite(info);
    } finally {
      setLoading(false);
    }
  };

  const [refreshing, setRefreshing] = React.useState(false);
  const onRefresh = async () => {
    setRefreshing(true);
    try { await load(); } finally { setRefreshing(false); }
  };

  React.useEffect(() => { const t = setTimeout(() => setShowRates(true), 1500); return () => clearTimeout(t); }, []);

  React.useEffect(() => { load(); }, []);

  const MetalCard = ({ label, metal }: { label: string; metal: 'gold' | 'silver' }) => (
    <Link href={{ pathname: '/(tabs)/categories', params: { metal } }} asChild>
      <RNView style={styles.catItem}>
        <FontAwesome name={metal === 'gold' ? 'diamond' : 'circle-o'} size={22} color={metal === 'gold' ? Colors.light.primaryGoldDark : Colors.light.silverDark} />
        <Text style={styles.catText}>{label}</Text>
      </RNView>
    </Link>
  );



  return (
    <ScrollView contentContainerStyle={styles.container} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}>
      <View style={styles.hero}>
        <RNView style={{ alignItems: 'flex-start' }}>
          <Text style={styles.heroTitle}>{site?.name || 'Exquisite Craftsmanship'}</Text>
          <Text style={styles.heroSub}>{site?.tagline || 'Discover featured collections'}</Text>
        </RNView>
        <View style={styles.heroRates}>{showRates ? <RatesWidget /> : <Text style={{ color: '#5A4B2C' }}>Loading live rates…</Text>}</View>
        <RNView style={{ flexDirection: 'row', gap: 10, marginTop: 10 }}>
          <Link href="/offers" asChild>
            <TouchableOpacity style={styles.ctaSecondary}>
              <Text style={styles.ctaSecondaryText}>View Offers</Text>
            </TouchableOpacity>
          </Link>
          <TouchableOpacity style={styles.ctaPrimary} onPress={() => router.push('/rates')}>
            <Text style={styles.ctaPrimaryText}>Gold & Silver Calculator</Text>
          </TouchableOpacity>
        </RNView>

      </View>

      <View style={styles.searchBar}>
        <FontAwesome name="search" size={18} color="#666" />
        <TextInput
          placeholder="Search jewelry..."
          style={styles.searchInput}
          placeholderTextColor="#888"
          value={query}
          onChangeText={setQuery}
          returnKeyType="search"
        />
      </View>

      <View style={styles.filterRow}>
        {(['all', 'gold', 'silver'] as const).map(m => (
          <TouchableOpacity key={m} onPress={() => setFilterMetal(m)}>
            <Text style={[styles.filterPill, filterMetal === m && styles.filterPillActive]}>{m === 'all' ? 'All' : m === 'gold' ? 'Gold' : 'Silver'}</Text>
          </TouchableOpacity>
        ))}
      </View>






      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Trending</Text>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalList}>
        {items
          .filter((p) => (filterMetal === 'all' || p.metal === filterMetal) && p.name.toLowerCase().includes(query.trim().toLowerCase()))
          .slice(0, 12)
          .map((p) => (
            <ProductCard key={p.id} item={p} />
          ))}
      </ScrollView>

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { paddingBottom: 28 },
  hero: {
    paddingTop: 36,
    paddingBottom: 18,
    paddingHorizontal: 16,
    backgroundColor: '#FFF8E6',
    borderBottomColor: '#EAE2CC',
    borderBottomWidth: 1,
  },
  heroTitle: { fontSize: 26, fontWeight: '900', color: Colors.light.accentNavy, letterSpacing: 0.5 },
  heroSub: { marginTop: 6, color: '#5A4B2C' },
  heroRates: { marginTop: 14 },
  ctaPrimary: {
    backgroundColor: Colors.light.primaryGold,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
  },
  ctaPrimaryText: { color: '#1B365D', fontWeight: '900' },
  ctaSecondary: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#EAE2CC',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
  },
  ctaSecondaryText: { color: Colors.light.accentNavy, fontWeight: '800' },
  searchBar: {
    margin: 16,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#eee',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  searchInput: { flex: 1, color: '#222' },
  sectionHeader: { paddingHorizontal: 16, paddingTop: 8 },
  sectionTitle: { fontWeight: '700', color: Colors.light.accentNavy, fontSize: 16 },
  categories: { paddingHorizontal: 16, paddingVertical: 10, flexDirection: 'row', gap: 12 },
  filterRow: { paddingHorizontal: 16, flexDirection: 'row', gap: 10, marginTop: -6, marginBottom: 6 },
  filterPill: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#eee',
    color: Colors.light.accentNavy,
    fontWeight: '700',
  },
  filterPillActive: { backgroundColor: Colors.light.primaryGold, borderColor: Colors.light.primaryGold, color: '#1B365D' },
  catItem: {
    flex: 1,
    minHeight: 72,
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#eee',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  catItemSmall: {
    minWidth: 120,
    paddingHorizontal: 14,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#eee',
    marginRight: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  catText: { fontWeight: '600', color: Colors.light.accentNavy },
  horizontalList: { paddingLeft: 16, paddingRight: 28, paddingVertical: 10 },
});

