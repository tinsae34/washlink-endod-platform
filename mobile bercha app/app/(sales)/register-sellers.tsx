import React, { useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity,
  TextInput, ActivityIndicator, KeyboardAvoidingView, Platform,
} from 'react-native';
import { useSales } from '@/contexts/SalesContext';
import { Ionicons } from '@expo/vector-icons';

const INITIAL_FORM = {
  shopName: '', managerName: '', phone: '', email: '',
  city: '', address: '', notes: '',
};

export default function RegisterSellersScreen() {
  const { registerSeller } = useSales();
  const [form, setForm] = useState(INITIAL_FORM);
  const [loading, setLoading] = useState(false);

  const update = (key: keyof typeof INITIAL_FORM, val: string) => setForm(p => ({ ...p, [key]: val }));

  const handleSubmit = async () => {
    if (!form.shopName.trim() || !form.managerName.trim() || !form.phone.trim() || !form.city.trim() || !form.address.trim()) {
      return;
    }
    setLoading(true);
    const success = await registerSeller({
      shopName: form.shopName.trim(),
      managerName: form.managerName.trim(),
      phone: form.phone.trim(),
      email: form.email.trim() || undefined,
      location: { city: form.city.trim(), address: form.address.trim() },
      notes: form.notes.trim() || undefined,
    });
    setLoading(false);
    if (success) setForm(INITIAL_FORM);
  };

  const Field = ({ label, field, placeholder, keyboardType = 'default', multiline = false }: any) => (
    <View style={styles.fieldGroup}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        style={[styles.input, multiline && styles.inputMultiline]}
        placeholder={placeholder}
        placeholderTextColor="#aaa"
        value={form[field as keyof typeof INITIAL_FORM]}
        onChangeText={(v) => update(field, v)}
        keyboardType={keyboardType}
        multiline={multiline}
        numberOfLines={multiline ? 3 : 1}
      />
    </View>
  );

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        <View style={styles.headerCard}>
          <Ionicons name="storefront-outline" size={32} color="#10b981" />
          <Text style={styles.headerTitle}>Register a New Seller</Text>
          <Text style={styles.headerSub}>Fill in the shop details below. An admin will review and approve.</Text>
        </View>

        {/* Shop Details */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Shop Details</Text>
          <Field label="Shop Name *" field="shopName" placeholder="e.g. Habesha Grill" />
          <Field label="Manager Full Name *" field="managerName" placeholder="e.g. Abebe Kebede" />
          <Field label="Phone Number *" field="phone" placeholder="e.g. 0911234567" keyboardType="phone-pad" />
          <Field label="Email (optional)" field="email" placeholder="e.g. shop@email.com" keyboardType="email-address" />
        </View>

        {/* Location */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Location</Text>
          <Field label="City *" field="city" placeholder="e.g. Addis Ababa" />
          <Field label="Address *" field="address" placeholder="e.g. Bole, Friendship Building" multiline />
        </View>

        {/* Notes */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Additional Notes</Text>
          <Field label="Notes (optional)" field="notes" placeholder="Any other information about the shop..." multiline />
        </View>

        <TouchableOpacity
          style={[styles.submitBtn, loading && { opacity: 0.7 }]}
          onPress={handleSubmit}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <>
              <Ionicons name="send" size={18} color="#fff" />
              <Text style={styles.submitText}>Submit Registration</Text>
            </>
          )}
        </TouchableOpacity>
        <View style={{ height: 40 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  content: { padding: 16 },
  headerCard: {
    backgroundColor: '#fff', borderRadius: 14, padding: 20, alignItems: 'center',
    marginBottom: 16, gap: 8,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2, elevation: 2,
  },
  headerTitle: { fontSize: 18, fontWeight: '700', color: '#333' },
  headerSub: { fontSize: 13, color: '#666', textAlign: 'center', lineHeight: 18 },
  card: {
    backgroundColor: '#fff', borderRadius: 14, padding: 16, marginBottom: 14,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2, elevation: 2,
  },
  cardTitle: { fontSize: 15, fontWeight: '700', color: '#333', marginBottom: 14 },
  fieldGroup: { marginBottom: 14 },
  fieldLabel: { fontSize: 13, fontWeight: '600', color: '#555', marginBottom: 6 },
  input: {
    borderWidth: 1, borderColor: '#e5e7eb', borderRadius: 10,
    paddingHorizontal: 14, paddingVertical: 12, fontSize: 15, color: '#333', backgroundColor: '#fafafa',
  },
  inputMultiline: { height: 80, textAlignVertical: 'top' },
  submitBtn: {
    backgroundColor: '#10b981', borderRadius: 14, paddingVertical: 16,
    flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8, marginTop: 4,
  },
  submitText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
