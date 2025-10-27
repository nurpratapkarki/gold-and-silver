import { Text, View } from '@/components/Themed';
import Colors from '@/constants/Colors';
import { apiSend, apiGet } from '@/constants/api';
import { router } from 'expo-router';
import React, { useEffect } from 'react';
import { ScrollView, StyleSheet, TextInput, TouchableOpacity } from 'react-native';
import { useAuth } from '@/components/AuthContext';

export default function AddressNewScreen() {
  const { accessToken } = useAuth();
  const [form, setForm] = React.useState<any>({
    full_name: '',
    phone: '',
    province: '',
    district: '',
    municipality: '',
    ward_no: '',
    landmark: '',
    is_default: true
  });
  const [hasAddress, setHasAddress] = React.useState(false);

  useEffect(() => {
    (async () => {
      try {
        const res = await apiGet('/addresses/', {}, accessToken || undefined);
        if (Array.isArray(res) && res.length > 0) setHasAddress(true);
      } catch { }
    })();
  }, [accessToken]);

  const save = async () => {
    if (hasAddress) {
      router.replace('/addresses');
      return;
    }
    try {
      await apiSend('POST', '/addresses/', form, accessToken || undefined);
      router.replace('/addresses');
    } catch (e) {
      console.warn(e);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Add Address</Text>
      <TextInput placeholder="Full name" value={form.full_name} onChangeText={(t) => setForm({ ...form, full_name: t })} style={styles.input} />
      <TextInput placeholder="Phone" value={form.phone} onChangeText={(t) => setForm({ ...form, phone: t })} style={styles.input} keyboardType="phone-pad" />
      <TextInput placeholder="Province" value={form.province} onChangeText={(t) => setForm({ ...form, province: t })} style={styles.input} />
      <TextInput placeholder="District" value={form.district} onChangeText={(t) => setForm({ ...form, district: t })} style={styles.input} />
      <TextInput placeholder="Municipality" value={form.municipality} onChangeText={(t) => setForm({ ...form, municipality: t })} style={styles.input} />
      <TextInput placeholder="Ward No" value={form.ward_no} onChangeText={(t) => setForm({ ...form, ward_no: t })} style={styles.input} />
      <TextInput placeholder="Nearest Landmark" value={form.landmark} onChangeText={(t) => setForm({ ...form, landmark: t })} style={styles.input} />
      <TouchableOpacity style={styles.primary} onPress={save}>
        <Text style={styles.primaryText}>{hasAddress ? 'Address Already Exists' : 'Save'}</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, paddingBottom: 28 },
  title: { fontSize: 20, fontWeight: '900', color: Colors.light.accentNavy, marginBottom: 12 },
  input: { backgroundColor: '#fff', borderRadius: 12, borderWidth: 1, borderColor: '#eee', padding: 12, marginBottom: 10 },
  primary: { marginTop: 4, backgroundColor: Colors.light.primaryGold, paddingVertical: 14, borderRadius: 12 },
  primaryText: { textAlign: 'center', fontWeight: '900', color: '#1B365D' },
});
