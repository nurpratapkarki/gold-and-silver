import Colors from '@/constants/Colors';
import { LinearGradient } from 'expo-linear-gradient';
import { Link } from 'expo-router';
import React from 'react';
import { Image, View as RNView, StyleSheet, TouchableOpacity } from 'react-native';
import { Text, View } from './Themed';

export type ApiProduct = { id: number; name: string; metal: 'gold' | 'silver'; image?: string | null; image_url?: string | null; price_npr?: number };

export default function ProductCard({ item, compact = false }: { item: ApiProduct; compact?: boolean }) {
  const price = item.price_npr ?? 0;
  const grad = item.metal === 'gold' ? (['#B8860B', '#D4AF37'] as const) : (['#9EA4A8', '#D7DBDE'] as const);

  return (
    <Link href={{ pathname: '/product/[id]', params: { id: item.id } }} asChild>
      <TouchableOpacity
        style={[styles.touch, compact && styles.touchCompact]}
        accessibilityRole="button"
        accessibilityLabel={`View details for ${item.name}`}
      >
        <LinearGradient colors={grad} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[styles.card, compact && styles.compact]}>
          <View lightColor="#fff" darkColor="#1A1A1A" style={styles.inner}>
            <RNView style={styles.imageWrap}>
              {((item as any).image || item.image_url) && (
                <Image source={{ uri: ((item as any).image as string) || (item.image_url as string) }} style={styles.image} resizeMode="cover" />
              )}
            </RNView>
            <View style={styles.info}>
              <Text numberOfLines={1} style={styles.name}>{item.name}</Text>
              <Text style={styles.price}>Rs. {price.toFixed(0)}</Text>
            </View>
          </View>
        </LinearGradient>
      </TouchableOpacity>
    </Link>
  );
}

const styles = StyleSheet.create({
  touch: { marginRight: 12 },
  touchCompact: { marginRight: 0 },
  card: { width: 160, borderRadius: 16, padding: 1.5, marginRight: 12 },
  compact: { width: '100%' },
  inner: {
    borderRadius: 14,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 10,

    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  imageWrap: { height: 110, backgroundColor: Colors.light.background },
  image: { width: '100%', height: '100%' },
  info: { padding: 10 },
  name: { fontWeight: '600', color: Colors.light.accentNavy },
  price: { marginTop: 6, fontWeight: '700', color: Colors.light.primaryGoldDark },
});

