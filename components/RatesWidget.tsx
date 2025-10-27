import Colors from '@/constants/Colors';
import React from 'react';
import { StyleSheet } from 'react-native';
import { Text, View } from './Themed';
import { API_BASE } from '@/constants/api';

// Live rates cache
let cache: any = {
  goldFinePerTolaToday: 0,
  goldFinePerTolaYesterday: 0,
  silverPerTolaToday: 0,
  silverPerTolaYesterday: 0,
  updatedAt: new Date(),
};

async function refreshRates() {
  try {
    const r = await fetch(`${API_BASE}/rates/nepal`).then((x) => x.json());
    cache = {
      goldFinePerTolaToday: r.today?.gold_fine_per_tola ?? 0,
      goldFinePerTolaYesterday: r.yesterday?.gold_fine_per_tola ?? 0,
      silverPerTolaToday: r.today?.silver_per_tola ?? 0,
      silverPerTolaYesterday: r.yesterday?.silver_per_tola ?? 0,
      updatedAt: new Date(),
    };
  } catch (e) {
    // keep old cache
  }
}

export function useRates() {
  const [, force] = React.useState(0);
  React.useEffect(() => {
    let alive = true;
    (async () => {
      await refreshRates();
      if (alive) force((x) => x + 1);
    })();
    const id = setInterval(async () => {
      await refreshRates();
      if (alive) force((x) => x + 1);
    }, 5 * 60 * 1000); // refresh every 5 min
    return () => { alive = false; clearInterval(id); };
  }, []);
  return { ...cache };
}

export default function RatesWidget() {
  const rates = useRates();
  const goldDelta = rates.goldFinePerTolaToday - rates.goldFinePerTolaYesterday;
  const silverDelta = rates.silverPerTolaToday - rates.silverPerTolaYesterday;

  return (
    <View style={styles.container}>
      <View style={styles.goldBlock}>
        <Text style={styles.badgeText}>Gold</Text>
        <Text style={styles.rateMain}>Rs. {Math.round(rates.goldFinePerTolaToday).toLocaleString()}/tola</Text>
        <Text style={[styles.delta, goldDelta > 0 ? styles.up : goldDelta < 0 ? styles.down : null]}>
          {goldDelta > 0 ? '+' : goldDelta < 0 ? '-' : ''}{Math.abs(goldDelta).toLocaleString()} from yesterday
        </Text>
      </View>
      <View style={styles.silverBlock}>
        <Text style={styles.badgeText}>Silver</Text>
        <Text style={styles.rateMain}>Rs. {Math.round(rates.silverPerTolaToday).toLocaleString()}/tola</Text>
        <Text style={[styles.delta, silverDelta > 0 ? styles.up : silverDelta < 0 ? styles.down : null]}>
          {silverDelta > 0 ? '+' : silverDelta < 0 ? '-' : ''}{Math.abs(silverDelta).toLocaleString()} from yesterday
        </Text>
      </View>
      <Text style={styles.updated}>Updated {rates.updatedAt.toLocaleTimeString()}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 12,
    padding: 12,
    backgroundColor: '#FFFFFFAA',
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'stretch',
    justifyContent: 'space-between',
    gap: 12,
  },
  goldBlock: {
    flex: 1,
    minWidth: '48%',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: Colors.light.primaryGold,
  },
  silverBlock: {
    flex: 1,
    minWidth: '48%',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: Colors.light.silver,
  },
  badgeText: {
    color: '#1B365D',
    fontWeight: '700',
  },
  rateMain: {
    color: '#1B365D',
    fontWeight: '800',
  },
  purityRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 6,
  },
  pill: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: '#ffffff88',
    color: '#1B365D',
    fontWeight: '700',
    overflow: 'hidden',
  },
  pillActive: {
    backgroundColor: '#fff',
  },
  updated: {
    marginLeft: 'auto',
    fontSize: 12,
    color: '#555',
  },
  delta: {
    fontWeight: '700',
  },
  up: {
    color: '#30da47ff', // green
  },
  down: {
    color: '#e53935', // red
  },
});

