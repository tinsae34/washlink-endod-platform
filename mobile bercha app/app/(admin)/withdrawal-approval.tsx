import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity,
  RefreshControl, Modal, TextInput, Alert, ActivityIndicator,
} from 'react-native';
import { useAuth } from '@/contexts/AuthContext';
import { Ionicons } from '@expo/vector-icons';
import { api } from '@/lib/api';
import * as DocumentPicker from 'expo-document-picker';

const STATUS_FILTERS = ['all', 'pending', 'approved', 'rejected', 'paid'] as const;

export default function WithdrawalApprovalScreen() {
  const { user } = useAuth();
  const [withdrawals, setWithdrawals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected' | 'paid'>('pending');
  const [selectedW, setSelectedW] = useState<any>(null);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [showPayModal, setShowPayModal] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [reference, setReference] = useState('');
  const [paymentFile, setPaymentFile] = useState<any>(null);
  const [processing, setProcessing] = useState(false);

  const authHeaders = () => ({ 'Authorization': `Bearer ${user?.token}`, 'Content-Type': 'application/json' });

  const fetchWithdrawals = async () => {
    try {
      const url = filter !== 'all' ? `${api.adminSalesWithdrawals}?status=${filter}` : api.adminSalesWithdrawals;
      const res = await fetch(url, { headers: authHeaders() });
      if (res.ok) { const data = await res.json(); setWithdrawals(data.withdrawals || []); }
    } catch (e) { console.error(e); }
    setLoading(false);
  };

  useEffect(() => { setLoading(true); fetchWithdrawals(); }, [filter]);

  const onRefresh = async () => { setRefreshing(true); await fetchWithdrawals(); setRefreshing(false); };

  const handleApprove = async (w: any) => {
    Alert.alert('Approve Withdrawal', `Approve ${w.amount} ETB withdrawal for ${w.salesUser?.fullName}?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Approve', onPress: async () => {
          setProcessing(true);
          try {
            const res = await fetch(api.adminSalesApproveW(w._id), { method: 'PUT', headers: authHeaders() });
            if (res.ok) { Alert.alert('Approved', 'Withdrawal request approved'); fetchWithdrawals(); }
            else { const d = await res.json(); Alert.alert('Error', d.message); }
          } catch { Alert.alert('Error', 'Network error'); }
          setProcessing(false);
        }
      },
    ]);
  };

  const handleReject = async () => {
    if (!selectedW) return;
    setProcessing(true);
    try {
      const res = await fetch(api.adminSalesRejectW(selectedW._id), {
        method: 'PUT', headers: authHeaders(),
        body: JSON.stringify({ reason: rejectReason.trim() || 'No reason provided' }),
      });
      if (res.ok) {
        Alert.alert('Rejected', 'Withdrawal request rejected');
        setShowRejectModal(false); setRejectReason(''); setSelectedW(null);
        fetchWithdrawals();
      }
    } catch { Alert.alert('Error', 'Network error'); }
    setProcessing(false);
  };

  const pickFile = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({ type: ['application/pdf', 'image/*'] });
      if (!result.canceled && result.assets?.[0]) setPaymentFile(result.assets[0]);
    } catch { Alert.alert('Error', 'Could not pick file'); }
  };

  const handleMarkPaid = async () => {
    if (!selectedW) return;
    setProcessing(true);
    try {
      const formData = new FormData();
      formData.append('reference', reference.trim());
      if (paymentFile) {
        formData.append('paymentFile', {
          uri: paymentFile.uri, name: paymentFile.name, type: paymentFile.mimeType || 'application/octet-stream',
        } as any);
      }
      const res = await fetch(api.adminSalesMarkPaid(selectedW._id), {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${user?.token}`, 'Accept': 'application/json' },
        body: formData,
      });
      const data = await res.json();
      if (res.ok) {
        Alert.alert('Paid', 'Withdrawal marked as paid and file uploaded');
        setShowPayModal(false); setReference(''); setPaymentFile(null); setSelectedW(null);
        fetchWithdrawals();
      } else {
        Alert.alert('Error', data.message || 'Failed');
      }
    } catch { Alert.alert('Error', 'Network error'); }
    setProcessing(false);
  };

  const getStatusColor = (s: string) => ({
    paid: '#10b981', approved: '#3b82f6', rejected: '#ef4444', pending: '#f59e0b',
  }[s] || '#999');

  if (loading) return <View style={styles.loader}><ActivityIndicator size="large" color="#10b981" /></View>;

  return (
    <View style={styles.container}>
      <View style={styles.filterRow}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterScrollContent}>
          {STATUS_FILTERS.map(f => (
            <TouchableOpacity key={f} style={[styles.filterChip, filter === f && styles.filterChipActive]} onPress={() => setFilter(f)}>
              <Text style={[styles.filterText, filter === f && styles.filterTextActive]}>{f.charAt(0).toUpperCase() + f.slice(1)}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <ScrollView style={styles.list} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#10B981" />}>
        {withdrawals.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="wallet-outline" size={64} color="#ccc" />
            <Text style={styles.emptyText}>No {filter === 'all' ? '' : filter} withdrawals</Text>
          </View>
        ) : (
          withdrawals.map((w) => (
            <View key={w._id} style={styles.card}>
              <View style={styles.cardHeader}>
                <View>
                  <Text style={styles.amount}>{w.amount} ETB</Text>
                  <Text style={styles.salesName}>{w.salesUser?.fullName} (@{w.salesUser?.username})</Text>
                  <Text style={styles.salesPhone}>{w.salesUser?.phone}</Text>
                </View>
                <View style={[styles.statusBadge, { backgroundColor: getStatusColor(w.status) + '20' }]}>
                  <Text style={[styles.statusText, { color: getStatusColor(w.status) }]}>{w.status}</Text>
                </View>
              </View>
              {w.reason && <Text style={styles.reasonText}>Reason: {w.reason}</Text>}
              {w.reference && <Text style={styles.refText}>Ref: {w.reference}</Text>}
              {w.status === 'rejected' && w.rejectionReason && (
                <View style={styles.rejectionBox}><Text style={styles.rejectionText}>{w.rejectionReason}</Text></View>
              )}
              <Text style={styles.dateText}>{new Date(w.createdAt).toLocaleDateString()}</Text>

              {w.status === 'pending' && (
                <View style={styles.actionsRow}>
                  <TouchableOpacity style={styles.approveBtn} onPress={() => handleApprove(w)} disabled={processing}>
                    <Ionicons name="checkmark" size={15} color="#fff" />
                    <Text style={styles.approveBtnText}>Approve</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.rejectBtn} onPress={() => { setSelectedW(w); setShowRejectModal(true); }} disabled={processing}>
                    <Ionicons name="close" size={15} color="#ef4444" />
                    <Text style={styles.rejectBtnText}>Reject</Text>
                  </TouchableOpacity>
                </View>
              )}
              {w.status === 'approved' && (
                <TouchableOpacity style={styles.payBtn} onPress={() => { setSelectedW(w); setShowPayModal(true); }} disabled={processing}>
                  <Ionicons name="cash" size={15} color="#fff" />
                  <Text style={styles.payBtnText}>Mark as Paid + Upload File</Text>
                </TouchableOpacity>
              )}
            </View>
          ))
        )}
        <View style={{ height: 40 }} />
      </ScrollView>

      {/* Reject Modal */}
      <Modal visible={showRejectModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Reject Withdrawal</Text>
              <TouchableOpacity onPress={() => { setShowRejectModal(false); setSelectedW(null); }}>
                <Ionicons name="close" size={24} color="#333" />
              </TouchableOpacity>
            </View>
            <Text style={styles.modalSubtitle}>{selectedW?.salesUser?.fullName} — {selectedW?.amount} ETB</Text>
            <TextInput
              style={[styles.input, { height: 80, textAlignVertical: 'top' }]}
              placeholder="Rejection reason..."
              value={rejectReason}
              onChangeText={setRejectReason}
              multiline
            />
            <TouchableOpacity style={[styles.confirmRejectBtn, processing && { opacity: 0.7 }]} onPress={handleReject} disabled={processing}>
              {processing ? <ActivityIndicator color="#fff" /> : <Text style={styles.confirmRejectText}>Confirm Rejection</Text>}
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Mark Paid Modal */}
      <Modal visible={showPayModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Mark as Paid</Text>
              <TouchableOpacity onPress={() => { setShowPayModal(false); setSelectedW(null); setPaymentFile(null); }}>
                <Ionicons name="close" size={24} color="#333" />
              </TouchableOpacity>
            </View>
            <Text style={styles.modalSubtitle}>{selectedW?.salesUser?.fullName} — {selectedW?.amount} ETB</Text>
            <Text style={styles.inputLabel}>Payment Reference</Text>
            <TextInput style={styles.input} placeholder="e.g. TXN-123456" value={reference} onChangeText={setReference} />
            <Text style={styles.inputLabel}>Upload Payment File (PDF/Image)</Text>
            <TouchableOpacity style={styles.filePicker} onPress={pickFile}>
              <Ionicons name="document-attach-outline" size={20} color="#10b981" />
              <Text style={styles.filePickerText}>{paymentFile ? paymentFile.name : 'Choose file...'}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.payConfirmBtn, processing && { opacity: 0.7 }]} onPress={handleMarkPaid} disabled={processing}>
              {processing ? <ActivityIndicator color="#fff" /> : (
                <><Ionicons name="cash" size={16} color="#fff" /><Text style={styles.payConfirmText}>Confirm Payment</Text></>
              )}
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
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 },
  amount: { fontSize: 22, fontWeight: 'bold', color: '#333' },
  salesName: { fontSize: 13, color: '#555', marginTop: 3 },
  salesPhone: { fontSize: 12, color: '#888' },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 10 },
  statusText: { fontSize: 12, fontWeight: '600', textTransform: 'capitalize' },
  reasonText: { fontSize: 13, color: '#555', marginBottom: 4 },
  refText: { fontSize: 12, color: '#888', marginBottom: 4 },
  rejectionBox: { backgroundColor: '#fee2e2', padding: 8, borderRadius: 8, marginBottom: 6 },
  rejectionText: { fontSize: 12, color: '#b91c1c' },
  dateText: { fontSize: 11, color: '#bbb', marginBottom: 10 },
  actionsRow: { flexDirection: 'row', gap: 10 },
  approveBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, backgroundColor: '#10b981', paddingVertical: 11, borderRadius: 10 },
  approveBtnText: { color: '#fff', fontWeight: '600', fontSize: 14 },
  rejectBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, backgroundColor: '#fee2e2', paddingVertical: 11, borderRadius: 10 },
  rejectBtnText: { color: '#ef4444', fontWeight: '600', fontSize: 14 },
  payBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, backgroundColor: '#3b82f6', paddingVertical: 11, borderRadius: 10 },
  payBtnText: { color: '#fff', fontWeight: '600', fontSize: 14 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: '#fff', borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 24 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  modalTitle: { fontSize: 18, fontWeight: '700', color: '#333' },
  modalSubtitle: { fontSize: 14, color: '#666', marginBottom: 16 },
  inputLabel: { fontSize: 13, fontWeight: '600', color: '#555', marginBottom: 8 },
  input: { borderWidth: 1, borderColor: '#e5e7eb', borderRadius: 12, padding: 14, fontSize: 15, backgroundColor: '#fafafa', color: '#333', marginBottom: 16 },
  filePicker: { flexDirection: 'row', alignItems: 'center', gap: 10, borderWidth: 1, borderColor: '#10b981', borderRadius: 12, padding: 14, marginBottom: 16, backgroundColor: '#f0fdf4' },
  filePickerText: { fontSize: 14, color: '#10b981', flex: 1 },
  confirmRejectBtn: { backgroundColor: '#ef4444', borderRadius: 12, paddingVertical: 16, alignItems: 'center' },
  confirmRejectText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  payConfirmBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: '#3b82f6', borderRadius: 12, paddingVertical: 16 },
  payConfirmText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});
