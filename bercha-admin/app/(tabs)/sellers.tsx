import React, { useState } from 'react';
import {
    View,
    Text,
    ScrollView,
    StyleSheet,
    TouchableOpacity,
    RefreshControl,
    Modal,
    TextInput,
    Alert,
} from 'react-native';
import { useAdmin } from '@/contexts/AdminContext';
import { Ionicons } from '@expo/vector-icons';

export default function SellersScreen() {
    const {
        shops,
        pendingPayouts,
        processPayout,
        createShop,
        fetchAllData
    } = useAdmin();
    const [refreshing, setRefreshing] = useState(false);
    const [activeTab, setActiveTab] = useState<'sellers' | 'payouts'>('sellers');
    const [showPayoutModal, setShowPayoutModal] = useState(false);
    const [showAddShopModal, setShowAddShopModal] = useState(false);
    const [selectedSeller, setSelectedSeller] = useState<any>(null);
    const [payoutAmount, setPayoutAmount] = useState('');
    const [payoutReference, setPayoutReference] = useState('');
    const [newShop, setNewShop] = useState({
        name: '',
        phone: '',
        email: '',
        address: '',
        city: '',
        username: '',
        password: '',
        fullName: '',
        bankHolderName: '',
        bankName: '',
        bankAccountNumber: '',
    });

    const onRefresh = async () => {
        setRefreshing(true);
        await fetchAllData();
        setRefreshing(false);
    };

    const handlePayout = async () => {
        if (!selectedSeller || !payoutAmount) return;

        const amount = parseFloat(payoutAmount);
        if (amount > selectedSeller.pendingPayout) {
            Alert.alert('Error', 'Amount exceeds pending payout');
            return;
        }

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
            name: newShop.name,
            phone: newShop.phone,
            email: newShop.email,
            location: {
                address: newShop.address,
                city: newShop.city,
            },
            manager: {
                username: newShop.username,
                password: newShop.password,
                fullName: newShop.fullName,
            },
            bankAccount: newShop.bankAccountNumber ? {
                holderName: newShop.bankHolderName,
                bankName: newShop.bankName,
                accountNumber: newShop.bankAccountNumber,
            } : undefined,
        });

        setShowAddShopModal(false);
        setNewShop({ name: '', phone: '', email: '', address: '', city: '', username: '', password: '', fullName: '', bankHolderName: '', bankName: '', bankAccountNumber: '' });
    };

    return (
        <View style={styles.container}>
            {/* Tabs */}
            <View style={styles.tabs}>
                <TouchableOpacity
                    style={[styles.tab, activeTab === 'sellers' && styles.activeTab]}
                    onPress={() => setActiveTab('sellers')}
                >
                    <Text style={[styles.tabText, activeTab === 'sellers' && styles.activeTabText]}>
                        All Sellers ({shops.length})
                    </Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.tab, activeTab === 'payouts' && styles.activeTab]}
                    onPress={() => setActiveTab('payouts')}
                >
                    <Text style={[styles.tabText, activeTab === 'payouts' && styles.activeTabText]}>
                        Pending Payouts ({pendingPayouts.length})
                    </Text>
                </TouchableOpacity>
            </View>

            <ScrollView
                style={styles.scrollView}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#10B981" />
                }
            >
                {activeTab === 'sellers' ? (
                    shops.map((shop) => (
                        <View key={shop._id} style={styles.sellerCard}>
                            <View style={styles.sellerHeader}>
                                <View style={styles.sellerIcon}>
                                    <Ionicons name="storefront" size={24} color="#10b981" />
                                </View>
                                <View style={styles.sellerInfo}>
                                    <Text style={styles.sellerName}>{shop.name}</Text>
                                    <Text style={styles.sellerPhone}>{shop.phone}</Text>
                                </View>
                                <View style={[styles.statusDot, { backgroundColor: shop.isActive ? '#10b981' : '#ef4444' }]} />
                            </View>

                            <View style={styles.earningsRow}>
                                <View style={styles.earning}>
                                    <Text style={styles.earningLabel}>Total Earnings</Text>
                                    <Text style={styles.earningValue}>{shop.totalEarnings || 0} ETB</Text>
                                </View>
                                <View style={styles.earning}>
                                    <Text style={styles.earningLabel}>Pending</Text>
                                    <Text style={[styles.earningValue, { color: '#f59e0b' }]}>{shop.pendingPayout || 0} ETB</Text>
                                </View>
                                <View style={styles.earning}>
                                    <Text style={styles.earningLabel}>Paid Out</Text>
                                    <Text style={[styles.earningValue, { color: '#10b981' }]}>{shop.paidOut || 0} ETB</Text>
                                </View>
                            </View>

                            {shop.bankAccount?.accountNumber && (
                                <View style={styles.bankInfo}>
                                    <Ionicons name="card-outline" size={16} color="#666" />
                                    <Text style={styles.bankText}>
                                        {shop.bankAccount.bankName} - {shop.bankAccount.accountNumber}
                                    </Text>
                                </View>
                            )}

                            {(shop.pendingPayout || 0) > 0 && (
                                <TouchableOpacity
                                    style={styles.payoutBtn}
                                    onPress={() => {
                                        setSelectedSeller(shop);
                                        setShowPayoutModal(true);
                                    }}
                                >
                                    <Ionicons name="cash-outline" size={18} color="#fff" />
                                    <Text style={styles.payoutBtnText}>Process Payout</Text>
                                </TouchableOpacity>
                            )}
                        </View>
                    ))
                ) : (
                    pendingPayouts.map((seller) => (
                        <View key={seller._id} style={styles.payoutCard}>
                            <View style={styles.payoutHeader}>
                                <Text style={styles.payoutName}>{seller.name}</Text>
                                <Text style={styles.payoutAmount}>{seller.pendingPayout} ETB</Text>
                            </View>

                            {seller.bankAccount?.accountNumber ? (
                                <View style={styles.bankInfo}>
                                    <Text style={styles.bankDetails}>
                                        {seller.bankAccount.holderName} | {seller.bankAccount.bankName}
                                    </Text>
                                    <Text style={styles.bankAccount}>{seller.bankAccount.accountNumber}</Text>
                                </View>
                            ) : (
                                <Text style={styles.noBankText}>⚠️ No bank account set up</Text>
                            )}

                            <TouchableOpacity
                                style={[styles.payoutBtn, !seller.bankAccount?.accountNumber && styles.payoutBtnDisabled]}
                                disabled={!seller.bankAccount?.accountNumber}
                                onPress={() => {
                                    setSelectedSeller(seller);
                                    setPayoutAmount(String(seller.pendingPayout));
                                    setShowPayoutModal(true);
                                }}
                            >
                                <Ionicons name="send" size={18} color="#fff" />
                                <Text style={styles.payoutBtnText}>Pay Now</Text>
                            </TouchableOpacity>
                        </View>
                    ))
                )}
            </ScrollView>

            {/* Add Shop FAB */}
            {activeTab === 'sellers' && (
                <TouchableOpacity style={styles.fab} onPress={() => setShowAddShopModal(true)}>
                    <Ionicons name="add" size={24} color="#fff" />
                </TouchableOpacity>
            )}

            {/* Payout Modal */}
            <Modal visible={showPayoutModal} animationType="slide" transparent>
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Process Payout</Text>
                            <TouchableOpacity onPress={() => setShowPayoutModal(false)}>
                                <Ionicons name="close" size={24} color="#333" />
                            </TouchableOpacity>
                        </View>

                        <Text style={styles.modalLabel}>Seller: {selectedSeller?.name}</Text>
                        <Text style={styles.modalLabel}>Available: {selectedSeller?.pendingPayout} ETB</Text>

                        <TextInput
                            style={styles.input}
                            placeholder="Amount"
                            value={payoutAmount}
                            onChangeText={setPayoutAmount}
                            keyboardType="numeric"
                        />
                        <TextInput
                            style={styles.input}
                            placeholder="Reference (optional)"
                            value={payoutReference}
                            onChangeText={setPayoutReference}
                        />

                        <TouchableOpacity style={styles.confirmBtn} onPress={handlePayout}>
                            <Text style={styles.confirmBtnText}>Confirm Payout</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>

            {/* Add Shop Modal */}
            <Modal visible={showAddShopModal} animationType="slide" transparent>
                <View style={styles.modalOverlay}>
                    <ScrollView style={styles.modalScroll}>
                        <View style={styles.modalContent}>
                            <View style={styles.modalHeader}>
                                <Text style={styles.modalTitle}>Add New Shop</Text>
                                <TouchableOpacity onPress={() => setShowAddShopModal(false)}>
                                    <Ionicons name="close" size={24} color="#333" />
                                </TouchableOpacity>
                            </View>

                            <Text style={styles.sectionLabel}>Shop Details</Text>
                            <TextInput style={styles.input} placeholder="Shop Name *" value={newShop.name} onChangeText={(t) => setNewShop({ ...newShop, name: t })} />
                            <TextInput style={styles.input} placeholder="Phone *" value={newShop.phone} onChangeText={(t) => setNewShop({ ...newShop, phone: t })} keyboardType="phone-pad" />
                            <TextInput style={styles.input} placeholder="Email" value={newShop.email} onChangeText={(t) => setNewShop({ ...newShop, email: t })} keyboardType="email-address" />
                            <TextInput style={styles.input} placeholder="Address" value={newShop.address} onChangeText={(t) => setNewShop({ ...newShop, address: t })} />
                            <TextInput style={styles.input} placeholder="City" value={newShop.city} onChangeText={(t) => setNewShop({ ...newShop, city: t })} />

                            <Text style={styles.sectionLabel}>Manager Account</Text>
                            <TextInput style={styles.input} placeholder="Manager Full Name" value={newShop.fullName} onChangeText={(t) => setNewShop({ ...newShop, fullName: t })} />
                            <TextInput style={styles.input} placeholder="Username *" value={newShop.username} onChangeText={(t) => setNewShop({ ...newShop, username: t })} autoCapitalize="none" />
                            <TextInput style={styles.input} placeholder="Password *" value={newShop.password} onChangeText={(t) => setNewShop({ ...newShop, password: t })} secureTextEntry />

                            <Text style={styles.sectionLabel}>Bank Account (for Payouts)</Text>
                            <TextInput style={styles.input} placeholder="Account Holder Name" value={newShop.bankHolderName} onChangeText={(t) => setNewShop({ ...newShop, bankHolderName: t })} />
                            <TextInput style={styles.input} placeholder="Bank Name (e.g. CBE, Awash)" value={newShop.bankName} onChangeText={(t) => setNewShop({ ...newShop, bankName: t })} />
                            <TextInput style={styles.input} placeholder="Account Number" value={newShop.bankAccountNumber} onChangeText={(t) => setNewShop({ ...newShop, bankAccountNumber: t })} keyboardType="numeric" />

                            <TouchableOpacity style={styles.confirmBtn} onPress={handleAddShop}>
                                <Text style={styles.confirmBtnText}>Create Shop</Text>
                            </TouchableOpacity>
                        </View>
                    </ScrollView>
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
    sellerCard: { backgroundColor: '#fff', borderRadius: 12, padding: 16, marginBottom: 12 },
    sellerHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
    sellerIcon: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#10b98120', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
    sellerInfo: { flex: 1 },
    sellerName: { fontSize: 16, fontWeight: '600', color: '#333' },
    sellerPhone: { fontSize: 13, color: '#666' },
    statusDot: { width: 10, height: 10, borderRadius: 5 },
    earningsRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
    earning: { alignItems: 'center' },
    earningLabel: { fontSize: 11, color: '#999' },
    earningValue: { fontSize: 14, fontWeight: '600', color: '#333', marginTop: 2 },
    bankInfo: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 10, backgroundColor: '#f8f8f8', borderRadius: 8, marginBottom: 12 },
    bankText: { fontSize: 13, color: '#666' },
    payoutBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: '#10b981', paddingVertical: 12, borderRadius: 8, gap: 8 },
    payoutBtnDisabled: { backgroundColor: '#ccc' },
    payoutBtnText: { color: '#fff', fontSize: 14, fontWeight: '600' },
    payoutCard: { backgroundColor: '#fff', borderRadius: 12, padding: 16, marginBottom: 12 },
    payoutHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
    payoutName: { fontSize: 16, fontWeight: '600', color: '#333' },
    payoutAmount: { fontSize: 18, fontWeight: 'bold', color: '#f59e0b' },
    bankDetails: { fontSize: 13, color: '#666' },
    bankAccount: { fontSize: 14, fontWeight: '500', color: '#333', marginTop: 2 },
    noBankText: { fontSize: 13, color: '#f59e0b', marginBottom: 12 },
    fab: { position: 'absolute', bottom: 20, right: 20, width: 56, height: 56, borderRadius: 28, backgroundColor: '#10b981', justifyContent: 'center', alignItems: 'center', elevation: 5 },
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
    modalScroll: { maxHeight: '90%' },
    modalContent: { backgroundColor: '#fff', borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20 },
    modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
    modalTitle: { fontSize: 18, fontWeight: '600', color: '#333' },
    modalLabel: { fontSize: 14, color: '#666', marginBottom: 8 },
    sectionLabel: { fontSize: 14, fontWeight: '600', color: '#333', marginTop: 12, marginBottom: 8 },
    input: { borderWidth: 1, borderColor: '#ddd', borderRadius: 8, padding: 12, marginBottom: 12, fontSize: 15 },
    confirmBtn: { backgroundColor: '#10b981', borderRadius: 12, paddingVertical: 14, alignItems: 'center', marginTop: 8 },
    confirmBtnText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});
