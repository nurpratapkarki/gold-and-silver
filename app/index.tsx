import { Text, View } from '@/components/Themed';
import Colors from '@/constants/Colors';
import { apiGet } from '@/constants/api';
import { router } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Image, StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function WelcomeScreen() {
  const fade = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.92)).current;

  const [site, setSite] = useState<any | null>(null);
  useEffect(() => {
    (async () => {
      try { const s = await apiGet('/site-info'); setSite(s); } catch { }
    })();
    Animated.parallel([
      Animated.timing(fade, {
        toValue: 1,
        duration: 900,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
      Animated.loop(
        Animated.sequence([
          Animated.timing(scale, { toValue: 1, duration: 1200, useNativeDriver: true }),
          Animated.timing(scale, { toValue: 0.96, duration: 1200, useNativeDriver: true }),
        ])
      ),
    ]).start();

    const t = setTimeout(() => {
      (async () => {
        try {
          const seen = await AsyncStorage.getItem('app/hasSeenOnboarding');
          if (!seen) { router.replace('/welcome'); return; }
          const access = await AsyncStorage.getItem('auth/access');
          if (access) router.replace('/(tabs)/home'); else router.replace('/auth/login');
        } catch {
          router.replace('/auth/login');
        }
      })();
    }, 1200);
    return () => clearTimeout(t);
  }, [fade, scale]);

  return (
    <View style={styles.container}>
      <Animated.View style={{ alignItems: 'center', opacity: fade, transform: [{ scale }] }}>
        {site?.logo ? (
          <Image source={{ uri: site.logo }} style={styles.logo} resizeMode="contain" />
        ) : (
          <Image source={require('../assets/images/splash-icon.png')} style={styles.logo} resizeMode="contain" />
        )}
        <Text style={styles.brand}>{site?.name || 'Aurum & Argent'}</Text>
        <Text style={styles.tagline}>{site?.tagline || 'Timeless Luxury in Gold & Silver'}</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.light.background,
  },
  logo: {
    width: 160,
    height: 160,
    marginBottom: 16,
  },
  brand: {
    fontSize: 28,
    fontWeight: '700',
    color: Colors.light.primaryGold,
    letterSpacing: 1,
  },
  tagline: {
    marginTop: 8,
    fontSize: 14,
    color: Colors.light.accentNavy,
  },
});

