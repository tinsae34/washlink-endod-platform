import React, { useState } from 'react';
import {
    View, Text, ScrollView, StyleSheet, TouchableOpacity,
    RefreshControl, Modal, TextInput,
} from 'react-native';
import { useSeller } from '@/contexts/SellerContext';
import { Ionicons } from '@expo/vector-icons';

export default function SellerEarningsScreen() {
    const { earnings, payouts, fetchEarnings, updateBankAccount } = useSeller();
    const [refreshing, setRefreshing] = useState(false);
    const [showBankModal, setShowBankModal] = useState(false);
    const [bankForm, setBankForm] = useState({
        holderName: '',
        bankName: '',
        accountNumber: '',
    });

    const onRefresh = async () => { setRefreshing(true); await fetchEarnings(); setRefreshing(false); };

    const openBankModal = () => {
        setBankForm({
            holderName: earnings?.bankAccount?.holderName || '',
            bankName: earnings?.bankAccount?.bankName || '',
            accountNumber: earnings?.bankAccount?.accountNumber || '',
        });
        setShowBankModal(true);
    };

    const handleUpdateBank = async () => {
        await updateBankAccount(bankForm);
        setShowBankModal(false);
    };

    const getPayoutStatusColor = (status: string) => {
        switch (status) {
            case 'paid': return '#10b981';
            case 'pending': return '#f59e0b';
            case 'rejected': return '#ef4444';
            default: return '#6b7280';
        }
    };

    return (
        <ScrollView style={styles.container} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#10B981" />}>
            {/* Summary Cards */}
            <View style={styles.summaryGrid}>
                <View style={[styles.summaryCard, { borderLeftColor: '#10b981' }]}>
                    <Text style={styles.summaryLabel}>Total Earnings</Text>
                    <Text style={styles.summaryValue}>{earnings?.totalEarnings || 0}</Text>
                    <Text style={styles.summaryUnit}>ETB</Text>
                </View>
                <View style={[styles.summaryCard, { borderLeftColor: '#f59e0b' }]}>
                    <Text style={styles.summaryLabel}>Pending Payout</Text>
                    <Text style={[styles.summaryValue, { color: '#f59e0b' }]}>{earnings?.pendingPayout || 0}</Text>
                    <Text style={styles.summaryUnit}>ETB</Text>
                </View>
                <View style={[styles.summaryCard, { borderLeftColor: '#3b82f6' }]}>
                    <Text style={styles.summaryLabel}>Paid Out</Text>
                    <Text style={[styles.summaryValue, { color: '#3b82f6' }]}>{earnings?.paidOut || 0}</Text>
                    <Text style={styles.summaryUnit}>ETB</Text>
                </View>
            </View>

            {/* Bank Account */}
            <View style={styles.section}>
                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>Bank Account</Text>
                    <TouchableOpacity style={styles.editBtn} onPress={openBankModal}>
                        <Ionicons name="create-outline" size={16} color="#fff" />
                        <Text style={styles.editBtnText}>{earnings?.hasBankAccount ? 'Edit' : 'Add'}</Text>
                    </TouchableOpacity>
                </View>

                {earnings?.hasBankAccount ? (
                    <View style={styles.bankCard}>
                        <View style={styles.bankRow}>
                            <Ionicons name="person-outline" size={18} color="#666" />
                            <Text style={styles.bankText}>{earnings.bankAccount?.holderName}</Text>
                        </View>
                        <View style={styles.bankRow}>
                            <Ionicons name="business-outline" size={18} color="#666" />
                            <Text style={styles.bankText}>{earnings.bankAccount?.bankName}</Text>
                        </View>
                        <View style={styles.bankRow}>
                            <Ionicons name="card-outline" size={18} color="#666" />
                            <Text style={styles.bankText}>••••{earnings.bankAccount?.accountNumber?.slice(-4)}</Text>
                        </View>
                    </View>
                ) : (
                    <View style={styles.noBankCard}>
                        <Ionicons name="warning-outline" size={32} color="#f59e0b" />
                        <Text style={styles.noBankText}>No bank account configured</Text>
                        <Text style={styles.noBankSubText}>Add your bank details to receive payouts</Text>
                    </View>
                )}
            </View>

            {/* Payout History */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Payout History</Text>
                {payouts.length === 0 ? (
                    <View style={styles.emptyContainer}>
                        <Ionicons name="receipt-outline" size={48} color="#ccc" />
                        <Text style={styles.emptyText}>No payouts yet</Text>
                    </View>
                ) : (
                    payouts.map((payout: any) => (
                        <View key={payout._id} style={styles.payoutCard}>
                            <View style={styles.payoutHeader}>
                                <Text style={styles.payoutAmount}>{payout.amount} ETB</Text>
                                <View style={[styles.statusBadge, { backgroundColor: getPayoutStatusColor(payout.status) + '20' }]}>
                                    <Text style={[styles.statusText, { color: getPayoutStatusColor(payout.status) }]}>
                                        {payout.status}
                                    </Text>
                                </View>
                            </View>
                            <Text style={styles.payoutDate}>{new Date(payout.createdAt).toLocaleDateString()}</Text>
                            {payout.reference && <Text style={styles.payoutRef}>Ref: {payout.reference}</Text>}
                        </View>
                    ))
                )}
            </View>
            <View style={{ height: 40 }} />

            {/* Bank Modal */}
            <Modal visible={showBankModal} animationType="slide" transparent>
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Bank Account Details</Text>
                            <TouchableOpacity onPress={() => setShowBankModal(false)}>
                                <Ionicons name="close" size={24} color="#333" />
                            </TouchableOpacity>
                        </View>
                        <TextInput
                            style={styles.input}
                            placeholder="Account Holder Name"
                            value={bankForm.holderName}
                            onChangeText={v => setBankForm(p => ({ ...p, holderName: v }))}
                        />
                        <TextInput
                            style={styles.input}
                            placeholder="Bank Name"
                            value={bankForm.bankName}
                            onChangeText={v => setBankForm(p => ({ ...p, bankName: v }))}
                        />
                        <TextInput
                            style={styles.input}
                            placeholder="Account Number"
                            value={bankForm.accountNumber}
                            onChangeText={v => setBankForm(p => ({ ...p, accountNumber: v }))}
                            keyboardType="numeric"
                        />
                        <TouchableOpacity style={styles.submitBtn} onPress={handleUpdateBank}>
                            <Text style={styles.submitBtnText}>Save Bank Account</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f5f5f5' },
    summaryGrid: { flexDirection: 'row', padding: 16, gap: 10 },
    summaryCard: {
        flex: 1, backgroundColor: '#fff', borderRadius: 12, padding: 14, borderLeftWidth: 4,
        shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2, elevation: 2,
    },
    summaryLabel: { fontSize: 11, color: '#999', marginBottom: 6 },
    summaryValue: { fontSize: 22, fontWeight: 'bold', color: '#333' },
    summaryUnit: { fontSize: 11, color: '#999', marginTop: 2 },
    section: { paddingHorizontal: 16, paddingBottom: 16 },
    sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
    sectionTitle: { fontSize: 18, fontWeight: '600', color: '#333' },
    editBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#10b981', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10 },
    editBtnText: { color: '#fff', fontSize: 13, fontWeight: '600' },
    bankCard: { backgroundColor: '#fff', borderRadius: 12, padding: 16, gap: 12 },
    bankRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    bankText: { fontSize: 15, color: '#333', fontWeight: '500' },
    noBankCard: { backgroundColor: '#fffbeb', borderRadius: 12, padding: 24, alignItems: 'center', gap: 8, borderWidth: 1, borderColor: '#fde68a' },
    noBankText: { fontSize: 16, fontWeight: '600', color: '#92400e' },
    noBankSubText: { fontSize: 13, color: '#b45309', textAlign: 'center' },
    emptyContainer: { alignItems: 'center', paddingVertical: 32 },
    emptyText: { fontSize: 15, color: '#999', marginTop: 12 },
    payoutCard: {
        backgroundColor: '#fff', borderRadius: 12, padding: 16, marginBottom: 10,
        shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2, elevation: 2,
    },
    payoutHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
    payoutAmount: { fontSize: 18, fontWeight: '700', color: '#333' },
    statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
    statusText: { fontSize: 12, fontWeight: '600', textTransform: 'capitalize' },
    payoutDate: { fontSize: 13, color: '#666' },
    payoutRef: { fontSize: 12, color: '#999', marginTop: 4 },
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
    modalContent: { backgroundColor: '#fff', borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 24 },
    modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
    modalTitle: { fontSize: 20, fontWeight: 'bold', color: '#333' },
    input: { borderWidth: 1, borderColor: '#e5e7eb', borderRadius: 12, padding: 14, marginBottom: 12, fontSize: 16, backgroundColor: '#f9fafb' },
    submitBtn: { backgroundColor: '#10b981', borderRadius: 12, paddingVertical: 16, alignItems: 'center', marginTop: 4 },
    submitBtnText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});
