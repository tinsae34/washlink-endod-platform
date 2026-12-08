import React, { useState } from 'react';
import {
    View, Text, ScrollView, StyleSheet, TouchableOpacity,
    RefreshControl, Modal, TextInput, Alert,
} from 'react-native';
import { useAdmin } from '@/contexts/AdminContext';
import { Ionicons } from '@expo/vector-icons';

export default function AdminSellersScreen() {
    const { shops, pendingPayouts, processPayout, createShop, fetchAllData } = useAdmin();
    const [refreshing, setRefreshing] = useState(false);
    const [activeTab, setActiveTab] = useState<'sellers' | 'payouts'>('sellers');
    const [showPayoutModal, setShowPayoutModal] = useState(false);
    const [showAddShopModal, setShowAddShopModal] = useState(false);
    const [selectedSeller, setSelectedSeller] = useState<any>(null);
    const [payoutAmount, setPayoutAmount] = useState('');
    const [payoutReference, setPayoutReference] = useState('');
    const [newShop, setNewShop] = useState({
        name: '', phone: '', email: '', address: '', city: '',
        username: '', password: '', fullName: '',
        bankHolderName: '', bankName: '', bankAccountNumber: '',
    });

    const onRefresh = async () => { setRefreshing(true); await fetchAllData(); setRefreshing(false); };

    const handlePayout = async () => {
        if (!selectedSeller || !payoutAmount) return;
        const amount = parseFloat(payoutAmount);
        if (amount > selectedSeller.pendingPayout) { Alert.alert('Error', 'Amount exceeds pending payout'); return; }
        await processPayout(selectedSeller._id, amount, payoutReference);
        setShowPayoutModal(false);
        setSelectedSeller(null);
        setPayoutAmount('');
        setPayoutReference('');
    };

    const handleAddShop = async () => {
        if (!newShop.name || !newShop.phone || !newShop.username || !newShop.password) {
            Alert.alert('Error', 'Please fill all required fields');
            return;
        }
        await createShop({
            name: newShop.name, phone: newShop.phone, email: newShop.email,
            location: { address: newShop.address, city: newShop.city },
            manager: { username: newShop.username, password: newShop.password, fullName: newShop.fullName },
            bankAccount: newShop.bankAccountNumber ? { holderName: newShop.bankHolderName, bankName: newShop.bankName, accountNumber: newShop.bankAccountNumber } : undefined,
        });
        setShowAddShopModal(false);
        setNewShop({ name: '', phone: '', email: '', address: '', city: '', username: '', password: '', fullName: '', bankHolderName: '', bankName: '', bankAccountNumber: '' });
    };

    return (
        <View style={styles.container}>
            <View style={styles.tabs}>
                <TouchableOpacity style={[styles.tab, activeTab === 'sellers' && styles.activeTab]} onPress={() => setActiveTab('sellers')}>
                    <Text style={[styles.tabText, activeTab === 'sellers' && styles.activeTabText]}>Sellers ({shops.length})</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.tab, activeTab === 'payouts' && styles.activeTab]} onPress={() => setActiveTab('payouts')}>
                    <Text style={[styles.tabText, activeTab === 'payouts' && styles.activeTabText]}>Payouts ({pendingPayouts.length})</Text>
                </TouchableOpacity>
            </View>

            <ScrollView style={styles.scrollView} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#10B981" />}>
                {activeTab === 'sellers' ? shops.map((shop) => (
                    <View key={shop._id} style={styles.shopCard}>
                        <View style={styles.shopHeader}>
                            <View style={styles.shopIcon}>
                                <Ionicons name="storefront" size={20} color="#10b981" />
                            </View>
                            <View style={{ flex: 1 }}>
                                <Text style={styles.shopName}>{shop.name}</Text>
                                <Text style={styles.shopLocation}>{shop.location?.city}</Text>
                            </View>
                            <View style={[styles.activeBadge, { backgroundColor: shop.isActive ? '#d1fae5' : '#fee2e2' }]}>
                                <Text style={{ fontSize: 11, color: shop.isActive ? '#10b981' : '#ef4444', fontWeight: '600' }}>
                                    {shop.isActive ? 'Active' : 'Inactive'}
                                </Text>
                            </View>
                        </View>
                        <View style={styles.shopMeta}>
                            <View style={styles.metaRow}>
                                <Ionicons name="call-outline" size={14} color="#666" />
                                <Text style={styles.metaText}>{shop.phone}</Text>
                            </View>
                            {shop.email && (
                                <View style={styles.metaRow}>
                                    <Ionicons name="mail-outline" size={14} color="#666" />
                                    <Text style={styles.metaText}>{shop.email}</Text>
                                </View>
                            )}
                            <View style={styles.metaRow}>
                                <Ionicons name="person-outline" size={14} color="#666" />
                                <Text style={styles.metaText}>{shop.manager?.username}</Text>
                            </View>
                        </View>
                        <View style={styles.earningsRow}>
                            <View style={styles.earningItem}>
                                <Text style={styles.earningLabel}>Total</Text>
                                <Text style={styles.earningValue}>{shop.totalEarnings || 0} ETB</Text>
                            </View>
                            <View style={styles.earningItem}>
                                <Text style={styles.earningLabel}>Pending</Text>
                                <Text style={[styles.earningValue, { color: '#f59e0b' }]}>{shop.pendingPayout || 0} ETB</Text>
                            </View>
                            <View style={styles.earningItem}>
                                <Text style={styles.earningLabel}>Paid</Text>
                                <Text style={[styles.earningValue, { color: '#10b981' }]}>{shop.paidOut || 0} ETB</Text>
                            </View>
                        </View>
                        {(shop.pendingPayout || 0) > 0 && (
                            <TouchableOpacity style={styles.payoutBtn} onPress={() => { setSelectedSeller(shop); setShowPayoutModal(true); }}>
                                <Ionicons name="cash-outline" size={16} color="#fff" />
                                <Text style={styles.payoutBtnText}>Process Payout</Text>
                            </TouchableOpacity>
                        )}
                    </View>
                )) : pendingPayouts.map((seller) => (
                    <View key={seller._id} style={styles.shopCard}>
                        <View style={styles.shopHeader}>
                            <Text style={styles.shopName}>{seller.name}</Text>
                            <Text style={[styles.earningValue, { color: '#f59e0b' }]}>{seller.pendingPayout || 0} ETB</Text>
                        </View>
                        <TouchableOpacity style={styles.payoutBtn} onPress={() => { setSelectedSeller(seller); setShowPayoutModal(true); }}>
                            <Ionicons name="cash-outline" size={16} color="#fff" />
                            <Text style={styles.payoutBtnText}>Process Payout</Text>
                        </TouchableOpacity>
                    </View>
                ))}
                <View style={{ height: 100 }} />
            </ScrollView>

            <TouchableOpacity style={styles.fab} onPress={() => setShowAddShopModal(true)}>
                <Ionicons name="add" size={28} color="#fff" />
            </TouchableOpacity>

            {/* Payout Modal */}
            <Modal visible={showPayoutModal} animationType="slide" transparent>
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Process Payout</Text>
                            <TouchableOpacity onPress={() => setShowPayoutModal(false)}><Ionicons name="close" size={24} color="#333" /></TouchableOpacity>
                        </View>
                        <Text style={styles.modalShopName}>{selectedSeller?.name}</Text>
                        <Text style={styles.modalAvailable}>Available: {selectedSeller?.pendingPayout || 0} ETB</Text>
                        <TextInput style={styles.input} placeholder="Amount (ETB)" value={payoutAmount} onChangeText={setPayoutAmount} keyboardType="decimal-pad" />
                        <TextInput style={styles.input} placeholder="Reference (optional)" value={payoutReference} onChangeText={setPayoutReference} />
                        <TouchableOpacity style={styles.submitBtn} onPress={handlePayout}>
                            <Text style={styles.submitBtnText}>Process Payout</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>

            {/* Add Shop Modal */}
            <Modal visible={showAddShopModal} animationType="slide" transparent>
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Add New Seller</Text>
                            <TouchableOpacity onPress={() => setShowAddShopModal(false)}><Ionicons name="close" size={24} color="#333" /></TouchableOpacity>
                        </View>
                        <ScrollView>
                            <Text style={styles.sectionLabel}>Shop Info</Text>
                            <TextInput style={styles.input} placeholder="Shop Name *" value={newShop.name} onChangeText={v => setNewShop(p => ({ ...p, name: v }))} />
                            <TextInput style={styles.input} placeholder="Phone *" value={newShop.phone} onChangeText={v => setNewShop(p => ({ ...p, phone: v }))} keyboardType="phone-pad" />
                            <TextInput style={styles.input} placeholder="Email" value={newShop.email} onChangeText={v => setNewShop(p => ({ ...p, email: v }))} keyboardType="email-address" />
                            <TextInput style={styles.input} placeholder="Address" value={newShop.address} onChangeText={v => setNewShop(p => ({ ...p, address: v }))} />
                            <TextInput style={styles.input} placeholder="City" value={newShop.city} onChangeText={v => setNewShop(p => ({ ...p, city: v }))} />
                            <Text style={styles.sectionLabel}>Manager Account</Text>
                            <TextInput style={styles.input} placeholder="Username *" value={newShop.username} onChangeText={v => setNewShop(p => ({ ...p, username: v }))} autoCapitalize="none" />
                            <TextInput style={styles.input} placeholder="Password *" value={newShop.password} onChangeText={v => setNewShop(p => ({ ...p, password: v }))} secureTextEntry />
                            <TextInput style={styles.input} placeholder="Full Name" value={newShop.fullName} onChangeText={v => setNewShop(p => ({ ...p, fullName: v }))} />
                            <Text style={styles.sectionLabel}>Bank Account (optional)</Text>
                            <TextInput style={styles.input} placeholder="Account Holder Name" value={newShop.bankHolderName} onChangeText={v => setNewShop(p => ({ ...p, bankHolderName: v }))} />
                            <TextInput style={styles.input} placeholder="Bank Name" value={newShop.bankName} onChangeText={v => setNewShop(p => ({ ...p, bankName: v }))} />
                            <TextInput style={styles.input} placeholder="Account Number" value={newShop.bankAccountNumber} onChangeText={v => setNewShop(p => ({ ...p, bankAccountNumber: v }))} keyboardType="numeric" />
                            <TouchableOpacity style={styles.submitBtn} onPress={handleAddShop}>
                                <Text style={styles.submitBtnText}>Create Seller</Text>
                            </TouchableOpacity>
                            <View style={{ height: 40 }} />
                        </ScrollView>
                    </View>
                </View>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f5f5f5' },
    tabs: { flexDirection: 'row', backgroundColor: '#fff', padding: 8, borderBottomWidth: 1, borderBottomColor: '#eee' },
    tab: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 8 },
    activeTab: { backgroundColor: '#10b981' },
    tabText: { fontSize: 13, color: '#666', fontWeight: '500' },
    activeTabText: { color: '#fff' },
    scrollView: { flex: 1, padding: 16 },
    shopCard: { backgroundColor: '#fff', borderRadius: 12, padding: 16, marginBottom: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2 },
    shopHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12, gap: 12 },
    shopIcon: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#d1fae5', justifyContent: 'center', alignItems: 'center' },
    shopName: { fontSize: 16, fontWeight: '600', color: '#333' },
    shopLocation: { fontSize: 13, color: '#666', marginTop: 2 },
    activeBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
    shopMeta: { gap: 6, marginBottom: 12 },
    metaRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    metaText: { fontSize: 13, color: '#666' },
    earningsRow: { flexDirection: 'row', backgroundColor: '#f9fafb', borderRadius: 8, padding: 12, gap: 8, marginBottom: 12 },
    earningItem: { flex: 1, alignItems: 'center' },
    earningLabel: { fontSize: 11, color: '#999', marginBottom: 4 },
    earningValue: { fontSize: 14, fontWeight: '700', color: '#333' },
    payoutBtn: { backgroundColor: '#10b981', borderRadius: 8, paddingVertical: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
    payoutBtnText: { color: '#fff', fontSize: 14, fontWeight: '600' },
    fab: { position: 'absolute', bottom: 24, right: 24, width: 56, height: 56, borderRadius: 28, backgroundColor: '#10b981', justifyContent: 'center', alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 8, elevation: 6 },
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
    modalContent: { backgroundColor: '#fff', borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20, maxHeight: '90%' },
    modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
    modalTitle: { fontSize: 18, fontWeight: '600', color: '#333' },
    modalShopName: { fontSize: 16, fontWeight: '600', color: '#333', marginBottom: 4 },
    modalAvailable: { fontSize: 14, color: '#f59e0b', marginBottom: 16 },
    sectionLabel: { fontSize: 13, fontWeight: '600', color: '#999', textTransform: 'uppercase', marginBottom: 8, marginTop: 8 },
    input: { borderWidth: 1, borderColor: '#e5e7eb', borderRadius: 12, padding: 14, marginBottom: 12, fontSize: 16, backgroundColor: '#f9fafb' },
    submitBtn: { backgroundColor: '#10b981', borderRadius: 12, paddingVertical: 16, alignItems: 'center', marginTop: 8 },
    submitBtnText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});
