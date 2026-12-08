import React, { useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity,
  RefreshControl, Modal, TextInput, Alert,
} from 'react-native';
import { useSales } from '@/contexts/SalesContext';
import { Ionicons } from '@expo/vector-icons';
import { api } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';

export default function WithdrawalRequestsScreen() {
  const { withdrawals, dashboard, fetchWithdrawals, fetchDashboard, requestWithdrawal } = useSales();
  const { user } = useAuth();
  const [refreshing, setRefreshing] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [amount, setAmount] = useState('');
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);

  const onRefresh = async () => { setRefreshing(true); await Promise.all([fetchWithdrawals(), fetchDashboard()]); setRefreshing(false); };

  const handleSubmit = async () => {
    const amt = parseFloat(amount);
    if (!amt || amt <= 0) { Alert.alert('Error', 'Please enter a valid amount'); return; }
    if (amt > (dashboard?.pendingWithdrawal ?? 0)) {
      Alert.alert('Error', `Maximum available: ${dashboard?.pendingWithdrawal ?? 0} ETB`);
      return;
    }
    setLoading(true);
    const success = await requestWithdrawal({ amount: amt, reason: reason.trim() || undefined });
    setLoading(false);
    if (success) { setShowModal(false); setAmount(''); setReason(''); }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid': return '#10b981';
      case 'approved': return '#3b82f6';
      case 'rejected': return '#ef4444';
      default: return '#f59e0b';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'paid': return 'checkmark-done-circle';
      case 'approved': return 'checkmark-circle';
      case 'rejected': return 'close-circle';
      default: return 'time';
    }
  };

  return (
    <View style={styles.container}>
      {/* Balance Card */}
      <View style={styles.balanceCard}>
        <View>
          <Text style={styles.balanceLabel}>Available Balance</Text>
          <Text style={styles.balanceAmount}>{dashboard?.pendingWithdrawal ?? 0} ETB</Text>
        </View>
        <TouchableOpacity
          style={[styles.withdrawBtn, (dashboard?.pendingWithdrawal ?? 0) <= 0 && styles.withdrawBtnDisabled]}
          onPress={() => setShowModal(true)}
          disabled={(dashboard?.pendingWithdrawal ?? 0) <= 0}
        >
          <Ionicons name="arrow-up-circle" size={18} color="#fff" />
          <Text style={styles.withdrawBtnText}>Request</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#10B981" />}
      >
        <Text style={styles.sectionTitle}>Request History</Text>
        {withdrawals.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="wallet-outline" size={64} color="#ccc" />
            <Text style={styles.emptyText}>No withdrawal requests yet</Text>
          </View>
        ) : (
          withdrawals.map((w) => (
            <View key={w._id} style={styles.card}>
              <View style={styles.cardHeader}>
                <View>
                  <Text style={styles.cardAmount}>{w.amount} ETB</Text>
                  <Text style={styles.cardDate}>{new Date(w.createdAt).toLocaleDateString()}</Text>
                </View>
                <View style={[styles.statusBadge, { backgroundColor: getStatusColor(w.status) + '20' }]}>
                  <Ionicons name={getStatusIcon(w.status) as any} size={14} color={getStatusColor(w.status)} />
                  <Text style={[styles.statusText, { color: getStatusColor(w.status) }]}>{w.status}</Text>
                </View>
              </View>
              {w.reason && <Text style={styles.reasonText}>Reason: {w.reason}</Text>}
              {w.reference && <Text style={styles.refText}>Ref: {w.reference}</Text>}
              {w.status === 'rejected' && w.rejectionReason && (
                <View style={styles.rejectionBox}>
                  <Ionicons name="information-circle-outline" size={14} color="#b91c1c" />
                  <Text style={styles.rejectionText}>{w.rejectionReason}</Text>
                </View>
              )}
              {w.status === 'paid' && w.paymentFile && (
                <View style={styles.fileBox}>
                  <Ionicons name="document-attach" size={16} color="#10b981" />
                  <Text style={styles.fileText}>Payment file available</Text>
                  <Text style={styles.filePath}>{api.image(w.paymentFile)}</Text>
                </View>
              )}
            </View>
          ))
        )}
        <View style={{ height: 40 }} />
      </ScrollView>

      {/* Request Modal */}
      <Modal visible={showModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Request Withdrawal</Text>
              <TouchableOpacity onPress={() => setShowModal(false)}>
                <Ionicons name="close" size={24} color="#333" />
              </TouchableOpacity>
            </View>
            <Text style={styles.availableText}>Available: {dashboard?.pendingWithdrawal ?? 0} ETB</Text>
            <Text style={styles.inputLabel}>Amount (ETB) *</Text>
            <TextInput
              style={styles.input}
              value={amount}
              onChangeText={setAmount}
              keyboardType="numeric"
              placeholder="Enter amount"
              placeholderTextColor="#aaa"
            />
            <Text style={styles.inputLabel}>Reason (optional)</Text>
            <TextInput
              style={[styles.input, { height: 80, textAlignVertical: 'top' }]}
              value={reason}
              onChangeText={setReason}
              placeholder="Why are you requesting this withdrawal?"
              placeholderTextColor="#aaa"
              multiline
            />
            <TouchableOpacity
              style={[styles.submitBtn, loading && { opacity: 0.7 }]}
              onPress={handleSubmit}
              disabled={loading}
            >
              <Text style={styles.submitBtnText}>Submit Request</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  balanceCard: {
    backgroundColor: '#10b981', margin: 16, borderRadius: 16, padding: 20,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
  },
  balanceLabel: { color: 'rgba(255,255,255,0.8)', fontSize: 13, marginBottom: 6 },
  balanceAmount: { color: '#fff', fontSize: 28, fontWeight: 'bold' },
  withdrawBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: 'rgba(255,255,255,0.25)', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 12 },
  withdrawBtnDisabled: { opacity: 0.5 },
  withdrawBtnText: { color: '#fff', fontWeight: '600', fontSize: 14 },
  list: { flex: 1, paddingHorizontal: 16 },
  sectionTitle: { fontSize: 17, fontWeight: '600', color: '#333', marginBottom: 12 },
  emptyContainer: { alignItems: 'center', paddingVertical: 60 },
  emptyText: { fontSize: 15, color: '#999', marginTop: 16 },
  card: {
    backgroundColor: '#fff', borderRadius: 14, padding: 16, marginBottom: 12,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2, elevation: 2,
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 },
  cardAmount: { fontSize: 20, fontWeight: '700', color: '#333' },
  cardDate: { fontSize: 12, color: '#999', marginTop: 3 },
  statusBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 10 },
  statusText: { fontSize: 12, fontWeight: '600', textTransform: 'capitalize' },
  reasonText: { fontSize: 13, color: '#555', marginBottom: 4 },
  refText: { fontSize: 12, color: '#888' },
  rejectionBox: { flexDirection: 'row', alignItems: 'flex-start', gap: 6, backgroundColor: '#fee2e2', padding: 10, borderRadius: 8, marginTop: 8 },
  rejectionText: { fontSize: 12, color: '#b91c1c', flex: 1 },
  fileBox: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#d1fae5', padding: 10, borderRadius: 8, marginTop: 8 },
  fileText: { fontSize: 13, color: '#065f46', fontWeight: '600' },
  filePath: { fontSize: 11, color: '#065f46', flex: 1 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: '#fff', borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 24 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  modalTitle: { fontSize: 20, fontWeight: 'bold', color: '#333' },
  availableText: { fontSize: 14, color: '#10b981', fontWeight: '600', marginBottom: 16 },
  inputLabel: { fontSize: 13, fontWeight: '600', color: '#555', marginBottom: 8 },
  input: { borderWidth: 1, borderColor: '#e5e7eb', borderRadius: 12, padding: 14, marginBottom: 14, fontSize: 15, backgroundColor: '#fafafa', color: '#333' },
  submitBtn: { backgroundColor: '#10b981', borderRadius: 12, paddingVertical: 16, alignItems: 'center' },
  submitBtnText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});
