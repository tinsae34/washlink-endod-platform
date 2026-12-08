import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity,
  RefreshControl, Modal, TextInput, Alert, ActivityIndicator,
} from 'react-native';
import { useAuth } from '@/contexts/AuthContext';
import { Ionicons } from '@expo/vector-icons';
import { api } from '@/lib/api';

const STATUS_FILTERS = ['all', 'pending', 'approved', 'rejected'] as const;

export default function RegistrationApprovalScreen() {
  const { user } = useAuth();
  const [registrations, setRegistrations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('pending');
  const [selectedReg, setSelectedReg] = useState<any>(null);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [processing, setProcessing] = useState(false);

  const authHeaders = () => ({ 'Authorization': `Bearer ${user?.token}`, 'Content-Type': 'application/json' });

  const fetchRegistrations = async () => {
    try {
      const url = filter !== 'all' ? `${api.adminSalesRegistrations}?status=${filter}` : api.adminSalesRegistrations;
      const res = await fetch(url, { headers: authHeaders() });
      if (res.ok) { const data = await res.json(); setRegistrations(data.registrations || []); }
    } catch (e) { console.error(e); }
    setLoading(false);
  };

  useEffect(() => { setLoading(true); fetchRegistrations(); }, [filter]);

  const onRefresh = async () => { setRefreshing(true); await fetchRegistrations(); setRefreshing(false); };

  const handleApprove = async (reg: any) => {
    Alert.alert(
      'Approve Registration',
      `Approve ${reg.shopName}? A seller account will be created automatically and credentials will be shown.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Approve', onPress: async () => {
            setProcessing(true);
            try {
              const res = await fetch(api.adminSalesApproveReg(reg._id), { method: 'PUT', headers: authHeaders() });
              const data = await res.json();
              if (res.ok) {
                Alert.alert(
                  '✅ Approved!',
                  `Shop created!\n\nUsername: ${data.credentials?.username}\nPassword: ${data.credentials?.password}\n\nShare these credentials with the seller.`,
                  [{ text: 'OK', onPress: fetchRegistrations }]
                );
              } else {
                Alert.alert('Error', data.message || 'Failed to approve');
              }
            } catch { Alert.alert('Error', 'Network error'); }
            setProcessing(false);
          }
        },
      ]
    );
  };

  const handleReject = async () => {
    if (!selectedReg) return;
    setProcessing(true);
    try {
      const res = await fetch(api.adminSalesRejectReg(selectedReg._id), {
        method: 'PUT', headers: authHeaders(),
        body: JSON.stringify({ reason: rejectReason.trim() || 'No reason provided' }),
      });
      if (res.ok) {
        Alert.alert('Rejected', 'Registration has been rejected');
        setShowRejectModal(false);
        setRejectReason('');
        setSelectedReg(null);
        fetchRegistrations();
      }
    } catch { Alert.alert('Error', 'Network error'); }
    setProcessing(false);
  };

  const getStatusStyle = (status: string) => {
    if (status === 'approved') return { bg: '#d1fae5', text: '#065f46' };
    if (status === 'rejected') return { bg: '#fee2e2', text: '#b91c1c' };
    return { bg: '#fef3c7', text: '#92400e' };
  };

  if (loading) return <View style={styles.loader}><ActivityIndicator size="large" color="#10b981" /></View>;

  return (
    <View style={styles.container}>
      {/* Filter Tabs */}
      <View style={styles.filterRow}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterScrollContent}>
          {STATUS_FILTERS.map(f => (
            <TouchableOpacity key={f} style={[styles.filterChip, filter === f && styles.filterChipActive]} onPress={() => setFilter(f)}>
              <Text style={[styles.filterText, filter === f && styles.filterTextActive]}>
                {f.charAt(0).toUpperCase() + f.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <ScrollView
        style={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#10B981" />}
      >
        {registrations.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="clipboard-outline" size={64} color="#ccc" />
            <Text style={styles.emptyText}>No {filter === 'all' ? '' : filter} registrations</Text>
          </View>
        ) : (
          registrations.map((reg) => {
            const ss = getStatusStyle(reg.status);
            return (
              <View key={reg._id} style={styles.card}>
                {/* Header */}
                <View style={styles.cardHeader}>
                  <View style={styles.shopIcon}>
                    <Ionicons name="storefront" size={20} color="#10b981" />
                  </View>
                  <View style={styles.cardInfo}>
                    <Text style={styles.shopName}>{reg.shopName}</Text>
                    <Text style={styles.salesInfo}>by {reg.salesUser?.fullName || 'Unknown'} (@{reg.salesUser?.username})</Text>
                  </View>
                  <View style={[styles.statusBadge, { backgroundColor: ss.bg }]}>
                    <Text style={[styles.statusText, { color: ss.text }]}>{reg.status}</Text>
                  </View>
                </View>

                {/* Details */}
                <View style={styles.detailsGrid}>
                  <View style={styles.detailRow}>
                    <Ionicons name="person-outline" size={14} color="#888" />
                    <Text style={styles.detailText}>{reg.managerName}</Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Ionicons name="call-outline" size={14} color="#888" />
                    <Text style={styles.detailText}>{reg.phone}</Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Ionicons name="location-outline" size={14} color="#888" />
                    <Text style={styles.detailText}>{reg.location?.city}, {reg.location?.address}</Text>
                  </View>
                  {reg.notes && (
                    <View style={styles.detailRow}>
                      <Ionicons name="document-text-outline" size={14} color="#888" />
                      <Text style={styles.detailText}>{reg.notes}</Text>
                    </View>
                  )}
                </View>

                {reg.status === 'rejected' && reg.rejectionReason && (
                  <View style={styles.reasonBox}>
                    <Text style={styles.reasonText}>Reason: {reg.rejectionReason}</Text>
                  </View>
                )}

                <Text style={styles.dateText}>Submitted: {new Date(reg.createdAt).toLocaleDateString()}</Text>

                {/* Actions */}
                {reg.status === 'pending' && (
                  <View style={styles.actionsRow}>
                    <TouchableOpacity
                      style={styles.approveBtn}
                      onPress={() => handleApprove(reg)}
                      disabled={processing}
                    >
                      <Ionicons name="checkmark" size={16} color="#fff" />
                      <Text style={styles.approveBtnText}>Approve</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.rejectBtn}
                      onPress={() => { setSelectedReg(reg); setShowRejectModal(true); }}
                      disabled={processing}
                    >
                      <Ionicons name="close" size={16} color="#ef4444" />
                      <Text style={styles.rejectBtnText}>Reject</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            );
          })
        )}
        <View style={{ height: 40 }} />
      </ScrollView>

      {/* Reject Modal */}
      <Modal visible={showRejectModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Reject Registration</Text>
              <TouchableOpacity onPress={() => { setShowRejectModal(false); setSelectedReg(null); }}>
                <Ionicons name="close" size={24} color="#333" />
              </TouchableOpacity>
            </View>
            <Text style={styles.modalShopName}>{selectedReg?.shopName}</Text>
            <Text style={styles.inputLabel}>Rejection Reason</Text>
            <TextInput
              style={[styles.input, { height: 80, textAlignVertical: 'top' }]}
              placeholder="Explain why this registration is being rejected..."
              value={rejectReason}
              onChangeText={setRejectReason}
              multiline
            />
            <TouchableOpacity
              style={[styles.confirmRejectBtn, processing && { opacity: 0.7 }]}
              onPress={handleReject}
              disabled={processing}
            >
              {processing ? <ActivityIndicator color="#fff" /> : <Text style={styles.confirmRejectText}>Confirm Rejection</Text>}
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  loader: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  filterRow: { backgroundColor: '#fff', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#f0f0f0' },
  filterScrollContent: { paddingHorizontal: 16, flexDirection: 'row', gap: 8 },
  filterChip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, backgroundColor: '#f5f5f5', borderWidth: 1, borderColor: '#e5e7eb' },
  filterChipActive: { backgroundColor: '#10b981', borderColor: '#10b981' },
  filterText: { fontSize: 13, color: '#666', fontWeight: '600' },
  filterTextActive: { color: '#fff' },
  list: { flex: 1, paddingHorizontal: 16 },
  emptyContainer: { alignItems: 'center', paddingVertical: 80 },
  emptyText: { fontSize: 16, color: '#999', marginTop: 16 },
  card: { backgroundColor: '#fff', borderRadius: 14, padding: 16, marginBottom: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2, elevation: 2 },
  cardHeader: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 12 },
  shopIcon: { width: 44, height: 44, borderRadius: 12, backgroundColor: '#d1fae5', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  cardInfo: { flex: 1 },
  shopName: { fontSize: 16, fontWeight: '700', color: '#333' },
  salesInfo: { fontSize: 12, color: '#888', marginTop: 2 },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 10 },
  statusText: { fontSize: 12, fontWeight: '600', textTransform: 'capitalize' },
  detailsGrid: { gap: 6, marginBottom: 10 },
  detailRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  detailText: { fontSize: 13, color: '#555', flex: 1 },
  reasonBox: { backgroundColor: '#fee2e2', padding: 10, borderRadius: 8, marginBottom: 8 },
  reasonText: { fontSize: 12, color: '#b91c1c' },
  dateText: { fontSize: 11, color: '#bbb', marginBottom: 10 },
  actionsRow: { flexDirection: 'row', gap: 10 },
  approveBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, backgroundColor: '#10b981', paddingVertical: 12, borderRadius: 10 },
  approveBtnText: { color: '#fff', fontWeight: '600', fontSize: 14 },
  rejectBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, backgroundColor: '#fee2e2', paddingVertical: 12, borderRadius: 10 },
  rejectBtnText: { color: '#ef4444', fontWeight: '600', fontSize: 14 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: '#fff', borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 24 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  modalTitle: { fontSize: 18, fontWeight: '700', color: '#333' },
  modalShopName: { fontSize: 15, color: '#666', marginBottom: 16 },
  inputLabel: { fontSize: 13, fontWeight: '600', color: '#555', marginBottom: 8 },
  input: { borderWidth: 1, borderColor: '#e5e7eb', borderRadius: 12, padding: 14, fontSize: 15, backgroundColor: '#fafafa', color: '#333', marginBottom: 16 },
  confirmRejectBtn: { backgroundColor: '#ef4444', borderRadius: 12, paddingVertical: 16, alignItems: 'center' },
  confirmRejectText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});
