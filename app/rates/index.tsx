import React from 'react';
import { View as RNView, StyleSheet, TextInput, TouchableOpacity, ScrollView, Dimensions } from 'react-native';
import { Text, View } from '@/components/Themed';
import Colors from '@/constants/Colors';
import { useRates } from '@/components/RatesWidget';
import { apiGet } from '@/constants/api';
import PriceHistoryChart from './PriceHistoryChart';

export default function RatesCalculatorScreen() {
  const rates = useRates();
  const [metal, setMetal] = React.useState<'gold' | 'silver'>('gold');
  const [purity, setPurity] = React.useState<'24K' | '22K' | '21K' | '18K'>('24K');
  const [weight, setWeight] = React.useState<string>('10');
  const [making, setMaking] = React.useState<string>('0'); // NPR
  const [chartData, setChartData] = React.useState<any>(null);
  const [loading, setLoading] = React.useState(false);

  const purityFactor = purity === '24K' ? 1 : purity === '22K' ? 22 / 24 : purity === '21K' ? 21 / 24 : 18 / 24;
  const nprPerG = metal === 'gold' ? rates.goldNprPerG : rates.silverNprPerG;
  const price = Math.round((Number(weight || 0) * nprPerG * purityFactor) + Number(making || 0));

  // Fetch chart data
  React.useEffect(() => {
    const fetchChartData = async () => {
      setLoading(true);
      try {
        const data = await apiGet('/rates/snapshots?days=30');
        setChartData(data);
      } catch (error) {
        console.error('Error fetching chart data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchChartData();
  }, []);

  const screenWidth = Dimensions.get('window').width;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      
      <Text style={styles.title}>Gold & Silver Calculator</Text>

      <View style={styles.card}>
        <Text style={styles.section}>Metal</Text>
        <RNView style={styles.row}>
          {(['gold', 'silver'] as const).map(m => (
            <Text key={m} onPress={() => setMetal(m)} style={[styles.pill, metal === m && styles.pillActive]}>{m === 'gold' ? 'Gold' : 'Silver'}</Text>
          ))}
        </RNView>
        {metal === 'gold' && (
          <>
            <Text style={styles.section}>Purity</Text>
            <RNView style={styles.row}>
              {(['24K', '22K', '21K', '18K'] as const).map(p => (
                <Text key={p} onPress={() => setPurity(p)} style={[styles.pill, purity === p && styles.pillActive]}>{p}</Text>
              ))}
            </RNView>
          </>
        )}
        <Text style={styles.section}>Weight (g)</Text>
        <TextInput style={styles.input} keyboardType="numeric" value={weight} onChangeText={setWeight} placeholder="e.g., 5" placeholderTextColor="#888" />
        <Text style={styles.section}>Making (Rs)</Text>
        <TextInput style={styles.input} keyboardType="numeric" value={making} onChangeText={setMaking} placeholder="0" placeholderTextColor="#888" />

        <RNView style={{ marginTop: 10, padding: 12, backgroundColor: '#F7F7F7', borderRadius: 10 }}>
          <Text style={{ color: Colors.light.accentNavy, fontWeight: '800' }}>Estimated Price</Text>
          <Text style={{ color: Colors.light.accentNavy, fontWeight: '900', fontSize: 20 }}>Rs. {price.toLocaleString()}</Text>
        </RNView>
      </View>

      <View style={styles.card}>
        <Text style={styles.section}>Price History (Past 7 Days)</Text>
        <Text style={styles.muted}>Source: Federation of Nepal Gold and Silver Dealers' Association</Text>
        <Text style={[styles.muted, { fontSize: 11, color: '#999', marginTop: 2 }]}>Rates shown per tola (11.66g)</Text>

        {/* Gold Chart */}
        <PriceHistoryChart chartData={chartData} loading={loading} metal="gold" />
        {/* Silver Chart */}
        <PriceHistoryChart chartData={chartData} loading={loading} metal="silver" />
      </View>

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, paddingBottom: 28 },
  title: { fontWeight: '900', fontSize: 20, color: Colors.light.accentNavy, marginBottom: 10 },
  card: { backgroundColor: '#fff', borderRadius: 12, borderWidth: 1, borderColor: '#eee', padding: 14, marginBottom: 12 },
  section: { fontWeight: '700', color: Colors.light.accentNavy, marginTop: 4 },
  row: { flexDirection: 'row', gap: 8, marginTop: 6, flexWrap: 'wrap' },
  pill: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999, backgroundColor: '#F2F2F2', color: '#1B365D', fontWeight: '700' },
  pillActive: { backgroundColor: Colors.light.primaryGold },
  input: { marginTop: 6, backgroundColor: '#fff', borderRadius: 10, borderWidth: 1, borderColor: '#eee', paddingHorizontal: 12, paddingVertical: 10, color: '#222' },
  muted: { color: '#666', marginBottom: 8 },
  badge: { color: '#1B365D', fontWeight: '800', marginTop: 8 },
  barRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 6 },
  bar: { height: 10, borderRadius: 6 },
  barLabel: { color: '#1B365D', fontWeight: '700' },
  chartContainer: { marginTop: 10, alignItems: 'center' },
  chart: { marginVertical: 8, borderRadius: 16 },
  legend: { flexDirection: 'row', justifyContent: 'center', marginTop: 10, gap: 20 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendColor: { width: 12, height: 12, borderRadius: 6 },
  legendText: { color: '#1B365D', fontWeight: '600', fontSize: 12 },
  loadingText: { color: '#666', textAlign: 'center', marginTop: 20 },
  errorText: { color: '#e74c3c', textAlign: 'center', marginTop: 20 },
});

