import ProductCard, { ApiProduct } from '@/components/ProductCard';
import { Text, View } from '@/components/Themed';
import Colors from '@/constants/Colors';
import { apiGet } from '@/constants/api';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { useLocalSearchParams } from 'expo-router';
import React from 'react';
import { View as RNView, ScrollView, StyleSheet, TouchableOpacity, useWindowDimensions, RefreshControl } from 'react-native';

const chips = ['All', 'Low', 'Mid', 'High'] as const;

export default function CategoriesScreen() {
  const { width } = useWindowDimensions();
  const cols = width > 900 ? 3 : 2;
  const { metal: metalParam, category: categoryParam } = useLocalSearchParams<{ metal?: 'gold' | 'silver'; category?: string }>();
  const [metal, setMetal] = React.useState<'gold' | 'silver'>((metalParam as 'gold' | 'silver') || 'gold');
  const [activeCategory] = React.useState<string | undefined>(categoryParam as string | undefined);
  const [chip, setChip] = React.useState<(typeof chips)[number]>('All');
  const [grid, setGrid] = React.useState(true);
  const [items, setItems] = React.useState<ApiProduct[]>([]);

  const load = async () => {
    try {
      const list = await apiGet('/products/');
      setItems(list);
    } catch { }
  };

  const [refreshing, setRefreshing] = React.useState(false);
  const onRefresh = async () => {
    setRefreshing(true);
    try { await load(); } finally { setRefreshing(false); }
  };

  React.useEffect(() => { load(); }, []);

  const filtered = items
    .filter((p) => p.metal === metal)
    .filter((p) => (activeCategory ? (p as any).category?.name === activeCategory : true))
    .filter((p) => {
      if (chip === 'All') return true;
      const price = (p.price_npr || 0) / 1000; // heuristic buckets
      if (chip === 'Low') return price < 200;
      if (chip === 'Mid') return price >= 200 && price < 800;
      return price >= 800;
    });

  return (
    <ScrollView contentContainerStyle={styles.container} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}>
      <View style={styles.headerRow}>
        {(['gold', 'silver'] as const).map((m) => (
          <TouchableOpacity key={m} style={[styles.segment, metal === m && styles.segmentActive]} onPress={() => setMetal(m)}>
            <Text style={[styles.segmentText, metal === m && styles.segmentTextActive]}>{m.toUpperCase()}</Text>
          </TouchableOpacity>
        ))}
        <RNView style={{ flex: 1 }} />
        <TouchableOpacity onPress={() => setGrid((g) => !g)} accessibilityRole="button">
          <FontAwesome name={grid ? 'th-large' : 'list'} size={20} color={Colors.light.accentNavy} />
        </TouchableOpacity>
      </View>

      <View style={styles.filters}>
        {chips.map((c) => (
          <TouchableOpacity key={c} style={[styles.chip, chip === c && styles.chipActive]} onPress={() => setChip(c)}>
            <Text style={[styles.chipText, chip === c && styles.chipTextActive]}>{c}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={[styles.grid, !grid && styles.list]}>
        {filtered.map((p) => (
          <RNView key={p.id} style={[grid ? { width: `${100 / cols - 2}%` } : { width: '100%' }, styles.gridItem]}>
            <ProductCard item={p} compact={grid} />
          </RNView>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16 },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 },
  segment: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#ddd',
    backgroundColor: '#fff',
  },
  segmentActive: { borderColor: Colors.light.primaryGold, backgroundColor: '#FFF8E6' },
  segmentText: { color: Colors.light.accentNavy, fontWeight: '600' },
  segmentTextActive: { color: Colors.light.primaryGoldDark },
  filters: { flexDirection: 'row', gap: 8, marginBottom: 12, flexWrap: 'wrap' },
  chip: { paddingVertical: 6, paddingHorizontal: 10, borderRadius: 999, backgroundColor: '#fff', borderWidth: 1, borderColor: '#eee' },
  chipActive: { backgroundColor: Colors.light.roseGold + '33', borderColor: Colors.light.roseGold },
  chipText: { color: '#555' },
  chipTextActive: { color: Colors.light.accentNavy, fontWeight: '700' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  list: { gap: 12 },
  gridItem: {},
});

