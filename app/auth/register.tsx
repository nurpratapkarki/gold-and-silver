import React, { useEffect, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, StyleSheet, TextInput, TouchableOpacity, Image, ScrollView } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Link, router } from 'expo-router';
import { Text, View } from '@/components/Themed';
import Colors from '@/constants/Colors';
import { useAuth } from '@/components/AuthContext';
import { apiGet } from '@/constants/api';

export default function RegisterScreen() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [province, setProvince] = useState('');
  const [district, setDistrict] = useState('');
  const [municipality, setMunicipality] = useState('');
  const [wardNo, setWardNo] = useState('');
  const [landmark, setLandmark] = useState(''); 
  const [password, setPassword] = useState('');
  const { register, user, ready } = useAuth();
  const [site, setSite] = useState<any | null>(null);

  useEffect(() => {
    if (!ready) return;
    (async () => { try { setSite(await apiGet('/site-info')); } catch { } })();
    if (user) router.replace('/(tabs)/home');
  }, [ready, user]);

  return (
    <KeyboardAvoidingView 
      behavior={Platform.select({ ios: 'padding', android: 'height' })} 
      style={{ flex: 1 }}
      keyboardVerticalOffset={Platform.select({ ios: 0, android: 0 })}
    >
      <LinearGradient colors={[Colors.light.background, '#FFF3D6']} style={{ flex: 1 }}>
        <ScrollView 
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.container}>
            {site?.logo ? (
              <Image source={{ uri: site.logo }} style={{ width: 120, height: 120, alignSelf: 'center' }} resizeMode="contain" />
            ) : null}
            <Text style={styles.brand}>{site?.name || 'Aurum & Argent'}</Text>
            {!!site?.tagline && <Text style={styles.sub}>{site.tagline}</Text>}
            <Text style={styles.title}>Create account</Text>

            <TextInput placeholder="Full Name" placeholderTextColor="#888" style={styles.input} value={fullName} onChangeText={setFullName} />
            <TextInput placeholder="Email" placeholderTextColor="#888" style={styles.input} value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
            <TextInput placeholder="Phone" placeholderTextColor="#888" style={styles.input} value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
            <TextInput placeholder="Province" placeholderTextColor="#888" style={styles.input} value={province} onChangeText={setProvince} />
            <TextInput placeholder="District" placeholderTextColor="#888" style={styles.input} value={district} onChangeText={setDistrict} />
            <TextInput placeholder="Municipality" placeholderTextColor="#888" style={styles.input} value={municipality} onChangeText={setMunicipality} />
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <TextInput style={[styles.input, { flex: 1 }]} placeholder="Ward No" placeholderTextColor="#888" value={wardNo} onChangeText={setWardNo} />
              <TextInput style={[styles.input, { flex: 2 }]} placeholder="Nearest Landmark" placeholderTextColor="#888" value={landmark} onChangeText={setLandmark} />
            </View>
            <TextInput placeholder="Password" placeholderTextColor="#888" style={styles.input} value={password} onChangeText={setPassword} secureTextEntry />

            <TouchableOpacity style={styles.primary} onPress={async () => {
              try {
                await register({
                  email,
                  password,
                  full_name: fullName,
                  phone,
                  province,
                  district,
                  municipality,
                  ward_no: wardNo,
                  landmark,
                });
                router.replace('/(tabs)/home');
              } catch (e) {
                console.warn(e);
                Alert.alert('Register failed', 'Please check your details and try again.');
              }
            }}>
              <Text style={styles.primaryText}>Sign up</Text>
            </TouchableOpacity>

            <View style={{ flexDirection: 'row', justifyContent: 'center', marginTop: 14, marginBottom: 30 }}>
              <Text style={{ color: '#666' }}>Have an account? </Text>
              <Link href="/auth/login" asChild>
                <TouchableOpacity>
                  <Text style={styles.link}>Sign in</Text>
                </TouchableOpacity>
              </Link>
            </View>
          </View>
        </ScrollView>
      </LinearGradient>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 20,
  },
  container: { 
    flex: 1, 
    padding: 20, 
    paddingTop: 80 
  },
  brand: { fontSize: 22, fontWeight: '900', color: Colors.light.primaryGold, textAlign: 'center' },
  sub: { marginTop: 4, fontSize: 13, color: '#666', textAlign: 'center' },
  title: { marginTop: 6, fontSize: 20, fontWeight: '800', textAlign: 'center' },
  input: { marginTop: 14, backgroundColor: '#fff', borderRadius: 12, borderWidth: 1, borderColor: '#EAE2CC', paddingHorizontal: 14, paddingVertical: 12, color: '#222' },
  primary: { marginTop: 16, backgroundColor: Colors.light.primaryGold, paddingVertical: 14, borderRadius: 12 },
  primaryText: { textAlign: 'center', fontWeight: '900', color: '#1B365D' },
  link: { color: Colors.light.accentNavy, fontWeight: '700', marginTop: 12, textAlign: 'center' },
})