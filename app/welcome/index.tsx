import { Text, View } from '@/components/Themed';
import Colors from '@/constants/Colors';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useCompanyInfo } from '@/components/useCompanyInfo';

import { StatusBar } from 'expo-status-bar';


import React, { useRef, useState } from 'react';
import { Dimensions, Image, View as RNView, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';

const { width } = Dimensions.get('window');

const slides = [
  {
    title: 'Timeless Luxury',
    subtitle: 'Discover exquisite gold & silver collections.',
    image: { uri: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=1200&auto=format&fit=crop' },
  },
  {
    title: 'Crafted to Perfection',
    subtitle: 'Every piece tells a story of elegance.',
    image: { uri: 'https://images.unsplash.com/photo-1612392061783-1a7b7bdb9253?q=80&w=1200&auto=format&fit=crop' },
  },
  {
    title: 'Exclusive Collections',
    subtitle: 'Limited editions for special moments.',
    image: { uri: 'https://images.unsplash.com/photo-1543294001-f7cd5d7fb516?q=80&w=1200&auto=format&fit=crop' },
  },
];

export default function WelcomeCarousel() {
  const [index, setIndex] = useState(0);
  const { companyInfo, loading } = useCompanyInfo();

  const ref = useRef<ScrollView>(null);

  return (
    <View style={{ flex: 1 }}>
      <StatusBar style="light" />
      <ScrollView
        ref={ref}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={(e) => {
          const x = e.nativeEvent.contentOffset.x;
          setIndex(Math.round(x / width));
        }}
        scrollEventThrottle={16}
      >
        {slides.map((s, i) => (
          <RNView key={i} style={{ width, flex: 1 }}>
            <LinearGradient colors={['#161616', '#0E0E0E']} style={{ flex: 1 }}>
              <Image source={s.image} style={styles.image} />
              <LinearGradient colors={["#00000000", "#000000AA", "#000000" as any]} style={styles.overlay} />
              <RNView style={styles.textWrap}>
                <Text style={styles.title}>{s.title}</Text>
                <Text style={styles.sub}>{s.subtitle}</Text>
              </RNView>
            </LinearGradient>
          </RNView>
        ))}
      </ScrollView>

      <RNView style={styles.dots}>
        {slides.map((_, i) => (
          <RNView key={i} style={[styles.dot, i === index && styles.dotActive]} />
        ))}
      </RNView>

      {/* Company Info Section */}
      {companyInfo && (
        <RNView style={styles.companyInfo}>
          {companyInfo.logo && (
            <Image source={{ uri: companyInfo.logo }} style={styles.companyLogo} />
          )}
          <Text style={styles.companyName}>{companyInfo.name}</Text>
          {companyInfo.tagline && (
            <Text style={styles.companyTagline}>{companyInfo.tagline}</Text>
          )}
        </RNView>
      )}

      <RNView style={styles.actions}>
        <TouchableOpacity onPress={async () => { try { await AsyncStorage.setItem('app/hasSeenOnboarding', '1'); } catch { } router.replace('/(tabs)/home'); }}>
          <Text style={styles.skip}>Skip</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.cta} onPress={async () => { try { await AsyncStorage.setItem('app/hasSeenOnboarding', '1'); } catch { } router.replace('/auth/login'); }}>
          <Text style={styles.ctaText}>Get Started</Text>
        </TouchableOpacity>
      </RNView>
    </View>
  );
}

const styles = StyleSheet.create({
  image: { width: '100%', height: '100%', opacity: 0.9 },
  overlay: { position: 'absolute', left: 0, right: 0, bottom: 0, height: '45%' },
  textWrap: { position: 'absolute', bottom: 110, left: 20, right: 20 },
  title: { fontSize: 28, fontWeight: '900', color: '#fff', letterSpacing: 0.5 },
  sub: { marginTop: 8, color: '#ddd' },
  dots: { position: 'absolute', bottom: 90, left: 0, right: 0, flexDirection: 'row', justifyContent: 'center', gap: 8 },
  dot: { width: 7, height: 7, borderRadius: 999, backgroundColor: '#777' },
  dotActive: { backgroundColor: Colors.light.primaryGold },
  companyInfo: {
    position: 'absolute',
    top: 50,
    left: 20,
    right: 20,
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.3)',
    padding: 16,
    borderRadius: 12,
    backdropFilter: 'blur(10px)'
  },
  companyLogo: {
    width: 60,
    height: 60,
    borderRadius: 30,
    marginBottom: 8
  },
  companyName: {
    fontSize: 18,
    fontWeight: '800',
    color: '#fff',
    textAlign: 'center'
  },
  companyTagline: {
    fontSize: 14,
    color: '#ddd',
    textAlign: 'center',
    marginTop: 4
  },
  actions: { position: 'absolute', bottom: 34, left: 20, right: 20, flexDirection: 'row', alignItems: 'center' },
  skip: { color: '#ddd', fontWeight: '700' },
  cta: { marginLeft: 'auto', backgroundColor: Colors.light.primaryGold, paddingHorizontal: 18, paddingVertical: 12, borderRadius: 999 },
  ctaText: { color: '#1B365D', fontWeight: '900' },
});

