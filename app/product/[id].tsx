import ProductCard from '@/components/ProductCard';
import { Text, View } from '@/components/Themed';
import Colors from '@/constants/Colors';
import { apiGet } from '@/constants/api';
import { useCart } from '@/components/CartContext';
import { Stack, useLocalSearchParams } from 'expo-router';
import React from 'react';
import { Alert, Image, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';

export default function ProductDetails() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [product, setProduct] = React.useState<any | null>(null);
  const [similar, setSimilar] = React.useState<any[]>([]);

  const { addItem } = useCart();

  React.useEffect(() => {
    (async () => {
      try {
        const p = await apiGet(`/products/${id}/`);
        setProduct(p);
        const list = await apiGet('/products/');
        setSimilar(list.filter((x: any) => x.metal === p.metal && x.id !== p.id).slice(0, 6));
      } catch (e) {
        setProduct(null);
      }
    })();
  }, [id]);

  if (!product) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <Text>Product not found.</Text>
      </View>
    );
  }

  const price = product.price_npr ?? 0;

  return (
    <>
      <Stack.Screen options={{ title: product.name }} />
      <ScrollView contentContainerStyle={styles.container}>
        {(product.image || product.image_url) ? (<Image source={{ uri: (product.image as string) || (product.image_url as string) }} style={styles.image} />) : null}

        <View style={styles.card}>
          <Text style={styles.title}>{product.name}</Text>
          <Text style={styles.price}>Rs. {price.toFixed(0)}</Text>

          <View style={styles.specsRow}>
            <Spec label="Metal" value={product.metal.toUpperCase()} />
            <Spec label="Net weight" value={`${product.net_weight_g} g`} />
            <Spec label="Purity" value={`${Math.round(product.purity * 1000) / 10}%`} />
            <Spec label="Wastage" value={`${product.wastage_percent}%`} />
            {product.making_percent > 0 ? (
              <Spec label="Making" value={`${product.making_percent}% of metal value`} />
            ) : (
              <Spec label="Making" value={`Rs. ${Number(product.making_npr || 0).toFixed(0)}`} />
            )}
          </View>

          <View style={styles.breakdown}>
            <Text style={styles.breakTitle}>Price breakdown</Text>
            <Text style={styles.breakLine}>Metal value: live × (net {product.net_weight_g} g + wastage {product.wastage_percent}%) × purity {product.purity}</Text>
            {product.making_percent > 0 ? (
              <Text style={styles.breakLine}>Making: {product.making_percent}% of metal value</Text>
            ) : (
              <Text style={styles.breakLine}>Making: Rs. {Number(product.making_npr || 0).toFixed(0)}</Text>
            )}
            <Text style={styles.breakLine}>Total (est.): Rs. {price.toFixed(0)}</Text>
          </View>

          <View style={styles.actions}>
            <PrimaryButton label="Add to Cart" onPress={async () => {
              try {
                const idNum = typeof product.id === 'string' ? parseInt(product.id, 10) : product.id;
                await addItem(idNum, 1);
                Alert.alert('Cart', 'Added to cart');
              } catch (e) {
                Alert.alert('Cart', 'Please sign in to add items');
              }
            }} />
            <SecondaryButton label="Wishlist" onPress={() => Alert.alert('Wishlist', 'Added to wishlist')} />
          </View>
        </View>

        {similar.length > 0 && (
          <View style={{ marginTop: 18 }}>
            <Text style={styles.similarTitle}>Similar products</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingVertical: 10 }}>
              {similar.map((s) => (
                <ProductCard key={s.id} item={s} />
              ))}
            </ScrollView>
          </View>
        )}
      </ScrollView>
    </>
  );
}

function Spec({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.spec}>
      <Text style={styles.specLabel}>{label}</Text>
      <Text style={styles.specValue}>{value}</Text>
    </View>
  );
}

function PrimaryButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <TouchableOpacity onPress={onPress} style={styles.primaryBtn} accessibilityRole="button" accessibilityLabel={label}>
      <Text style={styles.primaryBtnText}>{label}</Text>
    </TouchableOpacity>
  );
}

function SecondaryButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <TouchableOpacity onPress={onPress} style={styles.secondaryBtn} accessibilityRole="button" accessibilityLabel={label}>
      <Text style={styles.secondaryBtnText}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, paddingBottom: 28 },
  image: { width: '100%', height: 260, borderRadius: 16, backgroundColor: '#fff' },
  card: {
    marginTop: 14,
    padding: 14,
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#eee',
  },
  title: { fontWeight: '800', fontSize: 18, color: Colors.light.accentNavy },
  price: { marginTop: 8, fontWeight: '800', color: Colors.light.primaryGoldDark, fontSize: 18 },
  specsRow: { flexDirection: 'row', gap: 12, marginTop: 12, flexWrap: 'wrap' },
  spec: { padding: 10, borderRadius: 10, backgroundColor: '#FAF7F0', borderWidth: 1, borderColor: '#F1E9D2' },
  specLabel: { color: '#555', fontSize: 12 },
  specValue: { fontWeight: '700', color: Colors.light.accentNavy },
  breakdown: { marginTop: 14 },
  breakTitle: { fontWeight: '700', color: Colors.light.accentNavy, marginBottom: 6 },
  breakLine: { color: '#555', marginTop: 2 },
  actions: { flexDirection: 'row', gap: 10, marginTop: 16 },
  primaryBtn: { flex: 1, backgroundColor: Colors.light.primaryGoldDark, paddingVertical: 12, borderRadius: 12 },
  primaryBtnText: { textAlign: 'center', color: '#1B365D', fontWeight: '800' },
  secondaryBtn: { flex: 1, backgroundColor: '#fff', borderWidth: 1, borderColor: Colors.light.roseGold, paddingVertical: 12, borderRadius: 12 },
  secondaryBtnText: { textAlign: 'center', color: Colors.light.accentNavy, fontWeight: '700' },
  similarTitle: { fontWeight: '700', color: Colors.light.accentNavy, paddingHorizontal: 2 },
});

