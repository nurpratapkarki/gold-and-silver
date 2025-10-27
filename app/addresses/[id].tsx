import { Text, View } from '@/components/Themed';
import Colors from '@/constants/Colors';
import { apiGet, apiSend } from '@/constants/api';
import { useLocalSearchParams, router } from 'expo-router';
import React from 'react';
import { ScrollView, StyleSheet, TextInput, TouchableOpacity } from 'react-native';

export default function AddressEditScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const [form, setForm] = React.useState<any>({});

  React.useEffect(() => {
    if (!id) return;
    (async () => {
      try { setForm(await apiGet(`/addresses/${id}/`)); } catch {}
    })();
  }, [id]);

  const save = async () => {
    try {
      await apiSend('PATCH', `/addresses/${id}/`, form);
      router.replace('/addresses');
    } catch (e) { console.warn(e); }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Edit Address</Text>
      <TextInput placeholder="Full name" value={form.full_name} onChangeText={(t)=>setForm({...form, full_name: t})} style={styles.input} />
      <TextInput placeholder="Phone" value={form.phone} onChangeText={(t)=>setForm({...form, phone: t})} style={styles.input} keyboardType="phone-pad" />
      <TextInput placeholder="Address line 1" value={form.address1} onChangeText={(t)=>setForm({...form, address1: t})} style={styles.input} />
      <TextInput placeholder="Address line 2" value={form.address2} onChangeText={(t)=>setForm({...form, address2: t})} style={styles.input} />
      <TextInput placeholder="City" value={form.city} onChangeText={(t)=>setForm({...form, city: t})} style={styles.input} />
      <TextInput placeholder="Postal code" value={form.postal_code} onChangeText={(t)=>setForm({...form, postal_code: t})} style={styles.input} />

      <TouchableOpacity style={styles.primary} onPress={save}>
        <Text style={styles.primaryText}>Save</Text>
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
