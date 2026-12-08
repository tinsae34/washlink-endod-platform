import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity,
  RefreshControl, Modal, TextInput, Alert, ActivityIndicator,
} from 'react-native';
import { useAuth } from '@/contexts/AuthContext';
import { Ionicons } from '@expo/vector-icons';
import { api } from '@/lib/api';
import { router } from 'expo-router';

const NAV_CARDS = [
  {
    title: 'Registration Approvals',
    subtitle: 'Review & approve seller registrations',
    icon: 'clipboard-outline' as const,
    color: '#f59e0b',
    bg: '#fef3c7',
    route: '/(admin)/registration-approval' as const,
  },
  {
    title: 'Withdrawal & Payments',
    subtitle: 'Process withdrawal requests & payments',
    icon: 'cash-outline' as const,
    color: '#3b82f6',
    bg: '#dbeafe',
    route: '/(admin)/withdrawal-approval' as const,
  },
];

export default function SalesManagementScreen() {
  const { user } = useAuth();
  const [salesUsers, setSalesUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ username: '', password: '', fullName: '', phone: '', email: '', commissionPerSeller: '100' });
  const [activeSection, setActiveSection] = useState<'hub' | 'users'>('hub');

  const authHeaders = () => ({ 'Authorization': `Bearer ${user?.token}`, 'Content-Type': 'application/json' });

  const fetchSalesUsers = async () => {
    try {
      const res = await fetch(api.adminSalesUsers, { headers: authHeaders() });
      if (res.ok) { const data = await res.json(); setSalesUsers(data.salesUsers || []); }
    } catch (e) { console.error(e); }
    setLoading(false);
  };

  useEffect(() => { fetchSalesUsers(); }, []);

  const onRefresh = async () => { setRefreshing(true); await fetchSalesUsers(); setRefreshing(false); };

  const handleCreate = async () => {
    if (!form.username.trim() || !form.password.trim() || !form.fullName.trim() || !form.phone.trim()) {
      Alert.alert('Error', 'Username, password, full name and phone are required');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch(api.adminSalesUsers, {
        method: 'POST', headers: authHeaders(),
        body: JSON.stringify({ ...form, commissionPerSeller: parseInt(form.commissionPerSeller) || 100 }),
      });
      const data = await res.json();
      if (res.ok) {
        Alert.alert('Success', 'Sales user created successfully');
        setShowAddModal(false);
        setForm({ username: '', password: '', fullName: '', phone: '', email: '', commissionPerSeller: '100' });
        fetchSalesUsers();
      } else {
        Alert.alert('Error', data.message || 'Failed to create sales user');
      }
    } catch { Alert.alert('Error', 'Network error'); }
    setSubmitting(false);
  };

  const handleToggle = async (userId: string, currentState: boolean) => {
    Alert.alert(
      currentState ? 'Deactivate Account' : 'Activate Account',
      `Are you sure you want to ${currentState ? 'deactivate' : 'activate'} this sales account?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Confirm', onPress: async () => {
            try {
              const res = await fetch(api.adminSalesUserToggle(userId), { method: 'PUT', headers: authHeaders() });
              if (res.ok) fetchSalesUsers();
            } catch { Alert.alert('Error', 'Failed to update'); }
          }
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      {/* Section Toggle */}
      <View style={styles.segmentRow}>
        <TouchableOpacity
          style={[styles.segmentBtn, activeSection === 'hub' && styles.segmentBtnActive]}
          onPress={() => setActiveSection('hub')}
        >
          <Ionicons name="apps-outline" size={16} color={activeSection === 'hub' ? '#fff' : '#10b981'} />
          <Text style={[styles.segmentText, activeSection === 'hub' && styles.segmentTextActive]}>Sales Hub</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.segmentBtn, activeSection === 'users' && styles.segmentBtnActive]}
          onPress={() => setActiveSection('users')}
        >
          <Ionicons name="people-outline" size={16} color={activeSection === 'users' ? '#fff' : '#10b981'} />
          <Text style={[styles.segmentText, activeSection === 'users' && styles.segmentTextActive]}>
            Sales Users ({salesUsers.length})
          </Text>
        </TouchableOpacity>
      </View>

      {activeSection === 'hub' ? (
        <ScrollView style={styles.scrollView} contentContainerStyle={{ padding: 16 }}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#10B981" />}
        >
          {/* Quick Stats */}
          <View style={styles.quickStatsRow}>
            <View style={[styles.quickStat, { borderLeftColor: '#10b981' }]}>
              <Text style={styles.quickStatNum}>{salesUsers.length}</Text>
              <Text style={styles.quickStatLabel}>Total Agents</Text>
            </View>
            <View style={[styles.quickStat, { borderLeftColor: '#3b82f6' }]}>
              <Text style={[styles.quickStatNum, { color: '#3b82f6' }]}>{salesUsers.filter(u => u.isActive).length}</Text>
              <Text style={styles.quickStatLabel}>Active</Text>
            </View>
            <View style={[styles.quickStat, { borderLeftColor: '#f59e0b' }]}>
              <Text style={[styles.quickStatNum, { color: '#f59e0b' }]}>
                {salesUsers.reduce((sum: number, u: any) => sum + (u.registrationCount || 0), 0)}
              </Text>
              <Text style={styles.quickStatLabel}>Registrations</Text>
            </View>
          </View>

          {/* Navigation Cards */}
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          {NAV_CARDS.map((card) => (
            <TouchableOpacity
              key={card.route}
              style={styles.navCard}
              onPress={() => router.push(card.route as any)}
              activeOpacity={0.7}
            >
              <View style={[styles.navCardIcon, { backgroundColor: card.bg }]}>
                <Ionicons name={card.icon} size={26} color={card.color} />
              </View>
              <View style={styles.navCardContent}>
                <Text style={styles.navCardTitle}>{card.title}</Text>
                <Text style={styles.navCardSubtitle}>{card.subtitle}</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#ccc" />
            </TouchableOpacity>
          ))}

          {/* Add Sales User Card */}
          <TouchableOpacity style={styles.addCard} onPress={() => { setActiveSection('users'); setShowAddModal(true); }}>
            <View style={[styles.navCardIcon, { backgroundColor: '#d1fae5' }]}>
              <Ionicons name="person-add-outline" size={26} color="#10b981" />
            </View>
            <View style={styles.navCardContent}>
              <Text style={styles.navCardTitle}>Add Sales Agent</Text>
              <Text style={styles.navCardSubtitle}>Create a new sales user account</Text>
            </View>
            <Ionicons name="add-circle" size={24} color="#10b981" />
          </TouchableOpacity>

          {/* Top Performers */}
          {salesUsers.length > 0 && (
            <>
              <Text style={[styles.sectionTitle, { marginTop: 20 }]}>Top Performers</Text>
              {salesUsers
                .sort((a: any, b: any) => (b.approvedCount || 0) - (a.approvedCount || 0))
                .slice(0, 3)
                .map((u: any, idx: number) => (
                  <View key={u._id} style={styles.perfCard}>
                    <View style={[styles.rankCircle, {
                      backgroundColor: idx === 0 ? '#fef3c7' : idx === 1 ? '#e5e7eb' : '#fed7aa',
                    }]}>
                      <Text style={[styles.rankText, {
                        color: idx === 0 ? '#92400e' : idx === 1 ? '#374151' : '#9a3412',
                      }]}>#{idx + 1}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.perfName}>{u.fullName}</Text>
                      <Text style={styles.perfSub}>{u.approvedCount || 0} approved · {u.totalEarnings || 0} ETB</Text>
                    </View>
                    <View style={[styles.activeIndicator, { backgroundColor: u.isActive ? '#10b981' : '#d1d5db' }]} />
                  </View>
                ))
              }
            </>
          )}
          <View style={{ height: 30 }} />
        </ScrollView>
      ) : (
        /* ── Sales Users List ─────────────────────────────── */
        <>
          {loading ? (
            <View style={styles.loader}><ActivityIndicator size="large" color="#10b981" /></View>
          ) : (
            <ScrollView
              style={styles.scrollView}
              refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#10B981" />}
            >
              {salesUsers.length === 0 ? (
                <View style={styles.emptyContainer}>
                  <Ionicons name="people-outline" size={64} color="#ccc" />
                  <Text style={styles.emptyText}>No sales users yet</Text>
                  <TouchableOpacity style={styles.emptyBtn} onPress={() => setShowAddModal(true)}>
                    <Ionicons name="add" size={16} color="#fff" />
                    <Text style={styles.emptyBtnText}>Add First Agent</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <View style={{ padding: 16 }}>
                  {salesUsers.map((u) => (
                    <View key={u._id} style={styles.card}>
                      <View style={styles.cardHeader}>
                        <View style={styles.avatarCircle}>
                          <Ionicons name="person" size={22} color="#10b981" />
                        </View>
                        <View style={styles.cardInfo}>
                          <Text style={styles.fullName}>{u.fullName}</Text>
                          <Text style={styles.usernameText}>@{u.username}</Text>
                        </View>
                        <TouchableOpacity
                          style={[styles.toggleBtn, { backgroundColor: u.isActive ? '#fee2e2' : '#d1fae5' }]}
                          onPress={() => handleToggle(u._id, u.isActive)}
                        >
                          <Text style={[styles.toggleText, { color: u.isActive ? '#b91c1c' : '#065f46' }]}>
                            {u.isActive ? 'Deactivate' : 'Activate'}
                          </Text>
                        </TouchableOpacity>
                      </View>
                      <View style={styles.statsRow}>
                        <View style={styles.statItem}>
                          <Text style={styles.statNum}>{u.registrationCount}</Text>
                          <Text style={styles.statLabel}>Registered</Text>
                        </View>
                        <View style={styles.statItem}>
                          <Text style={[styles.statNum, { color: '#10b981' }]}>{u.approvedCount}</Text>
                          <Text style={styles.statLabel}>Approved</Text>
                        </View>
                        <View style={styles.statItem}>
                          <Text style={[styles.statNum, { color: '#f59e0b' }]}>{u.totalEarnings}</Text>
                          <Text style={styles.statLabel}>ETB</Text>
                        </View>
                        <View style={styles.statItem}>
                          <Text style={[styles.statNum, { color: '#3b82f6' }]}>{u.commissionPerSeller}</Text>
                          <Text style={styles.statLabel}>Commission</Text>
                        </View>
                      </View>
                      <View style={styles.contactRow}>
                        <Ionicons name="call-outline" size={13} color="#888" />
                        <Text style={styles.contactText}>{u.phone}</Text>
                        {u.email && <><Ionicons name="mail-outline" size={13} color="#888" /><Text style={styles.contactText}>{u.email}</Text></>}
                      </View>
                    </View>
                  ))}
                </View>
              )}
              <View style={{ height: 80 }} />
            </ScrollView>
          )}

          {/* FAB */}
          <TouchableOpacity style={styles.fab} onPress={() => setShowAddModal(true)}>
            <Ionicons name="add" size={28} color="#fff" />
          </TouchableOpacity>
        </>
      )}

      {/* Add Modal */}
      <Modal visible={showAddModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <ScrollView>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Create Sales User</Text>
                <TouchableOpacity onPress={() => setShowAddModal(false)}>
                  <Ionicons name="close" size={24} color="#333" />
                </TouchableOpacity>
              </View>
              {[
                { label: 'Username *', key: 'username', placeholder: 'e.g. salesagent1' },
                { label: 'Password *', key: 'password', placeholder: 'Strong password' },
                { label: 'Full Name *', key: 'fullName', placeholder: 'e.g. Abebe Kebede' },
                { label: 'Phone *', key: 'phone', placeholder: 'e.g. 0911234567', kb: 'phone-pad' },
                { label: 'Email (optional)', key: 'email', placeholder: 'email@example.com', kb: 'email-address' },
                { label: 'Commission per Seller (ETB)', key: 'commissionPerSeller', placeholder: '100', kb: 'numeric' },
              ].map(f => (
                <View key={f.key} style={{ marginBottom: 14 }}>
                  <Text style={styles.inputLabel}>{f.label}</Text>
                  <TextInput
                    style={styles.input}
                    placeholder={f.placeholder}
                    placeholderTextColor="#aaa"
                    value={form[f.key as keyof typeof form]}
                    onChangeText={v => setForm(p => ({ ...p, [f.key]: v }))}
                    keyboardType={(f.kb as any) || 'default'}
                    secureTextEntry={f.key === 'password'}
                    autoCapitalize="none"
                  />
                </View>
              ))}
              <TouchableOpacity
                style={[styles.submitBtn, submitting && { opacity: 0.7 }]}
                onPress={handleCreate}
                disabled={submitting}
              >
                {submitting ? <ActivityIndicator color="#fff" /> : <Text style={styles.submitBtnText}>Create Sales User</Text>}
              </TouchableOpacity>
              <View style={{ height: 40 }} />
            </View>
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  loader: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  scrollView: { flex: 1 },

  // Segment toggle
  segmentRow: {
    flexDirection: 'row', backgroundColor: '#fff', paddingHorizontal: 16, paddingVertical: 10, gap: 8,
    borderBottomWidth: 1, borderBottomColor: '#f0f0f0',
  },
  segmentBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
    paddingVertical: 10, borderRadius: 12, backgroundColor: '#f0fdf4', borderWidth: 1.5, borderColor: '#10b981',
  },
  segmentBtnActive: { backgroundColor: '#10b981' },
  segmentText: { fontSize: 13, fontWeight: '600', color: '#10b981' },
  segmentTextActive: { color: '#fff' },

  // Quick stats
  quickStatsRow: { flexDirection: 'row', gap: 10, marginBottom: 20 },
  quickStat: {
    flex: 1, backgroundColor: '#fff', borderRadius: 12, padding: 14, borderLeftWidth: 4,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 3, elevation: 2,
  },
  quickStatNum: { fontSize: 24, fontWeight: 'bold', color: '#10b981' },
  quickStatLabel: { fontSize: 11, color: '#999', marginTop: 3 },

  // Section
  sectionTitle: { fontSize: 16, fontWeight: '700', color: '#333', marginBottom: 12 },

  // Nav cards
  navCard: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 14, padding: 16,
    marginBottom: 10, gap: 14,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4, elevation: 3,
  },
  navCardIcon: { width: 52, height: 52, borderRadius: 14, justifyContent: 'center', alignItems: 'center' },
  navCardContent: { flex: 1 },
  navCardTitle: { fontSize: 15, fontWeight: '700', color: '#333' },
  navCardSubtitle: { fontSize: 12, color: '#888', marginTop: 3 },

  addCard: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 14, padding: 16,
    marginBottom: 10, gap: 14, borderWidth: 1.5, borderColor: '#d1fae5', borderStyle: 'dashed',
  },

  // Top performers
  perfCard: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 12, padding: 14,
    marginBottom: 8, gap: 12,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 2, elevation: 1,
  },
  rankCircle: { width: 36, height: 36, borderRadius: 18, justifyContent: 'center', alignItems: 'center' },
  rankText: { fontSize: 13, fontWeight: 'bold' },
  perfName: { fontSize: 14, fontWeight: '600', color: '#333' },
  perfSub: { fontSize: 12, color: '#888', marginTop: 2 },
  activeIndicator: { width: 10, height: 10, borderRadius: 5 },

  // User list
  emptyContainer: { alignItems: 'center', paddingVertical: 80, gap: 12 },
  emptyText: { fontSize: 16, color: '#999' },
  emptyBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#10b981',
    paddingHorizontal: 20, paddingVertical: 10, borderRadius: 12, marginTop: 4,
  },
  emptyBtnText: { color: '#fff', fontWeight: '600', fontSize: 14 },
  card: {
    backgroundColor: '#fff', borderRadius: 14, padding: 16, marginBottom: 12,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4, elevation: 3,
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
  avatarCircle: { width: 46, height: 46, borderRadius: 14, backgroundColor: '#d1fae5', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  cardInfo: { flex: 1 },
  fullName: { fontSize: 15, fontWeight: '700', color: '#333' },
  usernameText: { fontSize: 12, color: '#888', marginTop: 2 },
  toggleBtn: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 10 },
  toggleText: { fontSize: 12, fontWeight: '600' },
  statsRow: { flexDirection: 'row', borderTopWidth: 1, borderTopColor: '#f0f0f0', paddingTop: 12, marginBottom: 10 },
  statItem: { flex: 1, alignItems: 'center' },
  statNum: { fontSize: 16, fontWeight: '700', color: '#333' },
  statLabel: { fontSize: 10, color: '#999', marginTop: 2 },
  contactRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  contactText: { fontSize: 12, color: '#666', marginRight: 8 },
  fab: {
    position: 'absolute', right: 20, bottom: 20, width: 56, height: 56, borderRadius: 28,
    backgroundColor: '#10b981', justifyContent: 'center', alignItems: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 8, elevation: 8,
  },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: '#fff', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  modalTitle: { fontSize: 20, fontWeight: 'bold', color: '#333' },
  inputLabel: { fontSize: 13, fontWeight: '600', color: '#555', marginBottom: 6 },
  input: {
    borderWidth: 1, borderColor: '#e5e7eb', borderRadius: 12, padding: 14, fontSize: 15,
    backgroundColor: '#fafafa', color: '#333',
  },
  submitBtn: { backgroundColor: '#10b981', borderRadius: 12, paddingVertical: 16, alignItems: 'center', marginTop: 4 },
  submitBtnText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});
