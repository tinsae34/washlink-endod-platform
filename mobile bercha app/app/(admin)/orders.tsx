import React, { useState } from 'react';
import {
    View, Text, ScrollView, StyleSheet, TouchableOpacity,
    RefreshControl, Modal, Image, TextInput, Alert,
} from 'react-native';
import { useAdmin } from '@/contexts/AdminContext';
import { Ionicons } from '@expo/vector-icons';
import { api } from '@/lib/api';

export default function AdminOrdersScreen() {
    const { orders, pendingVerificationOrders, deliveryDrivers, updateOrderStatus, assignOrderToDriver, verifyScreenshot, fetchAllData } = useAdmin();
    const [refreshing, setRefreshing] = useState(false);
    const [selectedOrder, setSelectedOrder] = useState<any>(null);
    const [showScreenshot, setShowScreenshot] = useState(false);
    const [rejectReason, setRejectReason] = useState('');
    const [activeTab, setActiveTab] = useState<'all' | 'verification'>('all');

    const onRefresh = async () => { setRefreshing(true); await fetchAllData(); setRefreshing(false); };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'pending': return '#f59e0b';
            case 'uploaded': return '#3b82f6';
            case 'verified': case 'confirmed': return '#10b981';
            case 'preparing': return '#8b5cf6';
            case 'ready_for_pickup': return '#06b6d4';
            case 'out_for_delivery': return '#0ea5e9';
            case 'delivered': return '#22c55e';
            case 'cancelled': return '#ef4444';
            default: return '#6b7280';
        }
    };

    const handleVerify = async (verified: boolean) => {
        if (!selectedOrder) return;
        if (!verified && !rejectReason.trim()) { Alert.alert('Error', 'Please provide a rejection reason'); return; }
        await verifyScreenshot(selectedOrder._id, verified, rejectReason);
        setShowScreenshot(false);
        setSelectedOrder(null);
        setRejectReason('');
    };

    const displayOrders = activeTab === 'verification' ? pendingVerificationOrders : orders;

    return (
        <View style={styles.container}>
            <View style={styles.tabs}>
                <TouchableOpacity style={[styles.tab, activeTab === 'all' && styles.activeTab]} onPress={() => setActiveTab('all')}>
                    <Text style={[styles.tabText, activeTab === 'all' && styles.activeTabText]}>All Orders ({orders.length})</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.tab, activeTab === 'verification' && styles.activeTab]} onPress={() => setActiveTab('verification')}>
                    <Text style={[styles.tabText, activeTab === 'verification' && styles.activeTabText]}>Verify Payment ({pendingVerificationOrders.length})</Text>
                </TouchableOpacity>
            </View>

            <ScrollView style={styles.scrollView} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#10B981" />}>
                {displayOrders.length === 0 ? (
                    <Text style={styles.emptyText}>No orders found</Text>
                ) : (
                    displayOrders.map((order) => (
                        <View key={order._id} style={styles.orderCard}>
                            <View style={styles.orderHeader}>
                                <Text style={styles.orderId}>#{order._id.slice(-6)}</Text>
                                <View style={[styles.statusBadge, { backgroundColor: getStatusColor(order.status) }]}>
                                    <Text style={styles.statusText}>{order.status.replace(/_/g, ' ')}</Text>
                                </View>
                            </View>
                            <Text style={styles.customerName}>{order.user?.name || order.user?.phone}</Text>
                            <Text style={styles.address} numberOfLines={2}>{order.address}</Text>
                            <View style={styles.itemsContainer}>
                                {order.items.slice(0, 2).map((item: any, idx: number) => (
                                    <Text key={idx} style={styles.itemText}>• {item.menu?.name} x{item.quantity}</Text>
                                ))}
                                {order.items.length > 2 && <Text style={styles.moreItems}>+{order.items.length - 2} more</Text>}
                            </View>
                            <View style={styles.orderFooter}>
                                <Text style={styles.amount}>{order.totalAmount} ETB</Text>
                                <Text style={styles.date}>{new Date(order.createdAt).toLocaleDateString()}</Text>
                            </View>
                            <TouchableOpacity style={styles.detailsBtn} onPress={() => setSelectedOrder(order)}>
                                <Text style={styles.detailsBtnText}>View Full Details</Text>
                                <Ionicons name="chevron-forward" size={16} color="#3b82f6" />
                            </TouchableOpacity>
                            {order.payment?.screenshot && (
                                <TouchableOpacity style={styles.screenshotButton} onPress={() => { setSelectedOrder(order); setShowScreenshot(true); }}>
                                    <Ionicons name="image" size={18} color="#3b82f6" />
                                    <Text style={styles.screenshotButtonText}>View Payment Screenshot</Text>
                                </TouchableOpacity>
                            )}
                            <View style={styles.actions}>
                                <TouchableOpacity style={[styles.actionBtn, { backgroundColor: '#f59e0b' }]} onPress={() => updateOrderStatus(order._id, 'confirmed')}>
                                    <Text style={styles.actionBtnText}>Confirm</Text>
                                </TouchableOpacity>
                                <TouchableOpacity style={[styles.actionBtn, { backgroundColor: '#8b5cf6' }]} onPress={() => updateOrderStatus(order._id, 'preparing')}>
                                    <Text style={styles.actionBtnText}>Preparing</Text>
                                </TouchableOpacity>
                                <TouchableOpacity style={[styles.actionBtn, { backgroundColor: '#22c55e' }]} onPress={() => updateOrderStatus(order._id, 'delivered')}>
                                    <Text style={styles.actionBtnText}>Delivered</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    ))
                )}
            </ScrollView>

            {/* Order Details Modal */}
            <Modal visible={!!(selectedOrder && !showScreenshot)} animationType="slide" transparent>
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Order Details</Text>
                            <TouchableOpacity onPress={() => setSelectedOrder(null)}>
                                <Ionicons name="close" size={24} color="#333" />
                            </TouchableOpacity>
                        </View>
                        {selectedOrder && (
                            <ScrollView>
                                <View style={styles.detailSection}>
                                    <Text style={styles.sectionLabel}>Customer</Text>
                                    <Text style={styles.detailText}>{selectedOrder.user?.name || 'Guest'}</Text>
                                    <Text style={styles.detailSubText}>{selectedOrder.user?.phone}</Text>
                                </View>
                                <View style={styles.detailSection}>
                                    <Text style={styles.sectionLabel}>Delivery Address</Text>
                                    <Text style={styles.detailText}>{selectedOrder.address}</Text>
                                </View>
                                <View style={styles.detailSection}>
                                    <Text style={styles.sectionLabel}>Items ({selectedOrder.items.length})</Text>
                                    {selectedOrder.items.map((item: any, index: number) => (
                                        <View key={index} style={styles.detailItem}>
                                            {item.menu?.image ? (
                                                <Image source={{ uri: api.image(item.menu.image) }} style={styles.detailItemImage} />
                                            ) : (
                                                <View style={styles.detailItemPlaceholder} />
                                            )}
                                            <View style={{ flex: 1 }}>
                                                <Text style={styles.detailItemName}>{item.menu?.name}</Text>
                                                <Text style={styles.detailItemPrice}>{item.quantity} x {item.price} ETB</Text>
                                            </View>
                                            <Text style={styles.detailItemTotal}>{item.quantity * item.price} ETB</Text>
                                        </View>
                                    ))}
                                    <View style={styles.totalRow}>
                                        <Text style={styles.totalLabel}>Total</Text>
                                        <Text style={styles.totalValue}>{selectedOrder.totalAmount} ETB</Text>
                                    </View>
                                </View>
                                <Text style={[styles.sectionLabel, { marginTop: 16, marginHorizontal: 4 }]}>Update Status</Text>
                                <View style={styles.actions}>
                                    {['confirmed', 'preparing', 'ready_for_pickup', 'out_for_delivery', 'delivered', 'cancelled'].map(s => (
                                        <TouchableOpacity key={s} style={[styles.actionBtn, { backgroundColor: getStatusColor(s), marginBottom: 4 }]}
                                            onPress={() => { updateOrderStatus(selectedOrder._id, s); setSelectedOrder(null); }}>
                                            <Text style={styles.actionBtnText}>{s.replace(/_/g, ' ')}</Text>
                                        </TouchableOpacity>
                                    ))}
                                </View>
                                <View style={{ height: 40 }} />
                            </ScrollView>
                        )}
                    </View>
                </View>
            </Modal>

            {/* Screenshot Modal */}
            <Modal visible={showScreenshot} animationType="slide" transparent>
                <View style={[styles.modalOverlay, { backgroundColor: 'rgba(0,0,0,0.85)' }]}>
                    <View style={[styles.modalContent, { maxHeight: '85%' }]}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Payment Screenshot</Text>
                            <TouchableOpacity onPress={() => setShowScreenshot(false)}>
                                <Ionicons name="close" size={24} color="#333" />
                            </TouchableOpacity>
                        </View>
                        {selectedOrder?.payment?.screenshot && (
                            <Image source={{ uri: api.image(selectedOrder.payment.screenshot) }} style={styles.screenshotImage} resizeMode="contain" />
                        )}
                        {activeTab === 'verification' && (
                            <View style={{ marginTop: 16 }}>
                                <TextInput style={styles.rejectInput} placeholder="Rejection reason (if rejecting)" value={rejectReason} onChangeText={setRejectReason} multiline />
                                <View style={styles.verifyActions}>
                                    <TouchableOpacity style={[styles.verifyBtn, { backgroundColor: '#ef4444' }]} onPress={() => handleVerify(false)}>
                                        <Ionicons name="close-circle" size={20} color="#fff" />
                                        <Text style={styles.verifyBtnText}>Reject</Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity style={[styles.verifyBtn, { backgroundColor: '#10b981' }]} onPress={() => handleVerify(true)}>
                                        <Ionicons name="checkmark-circle" size={20} color="#fff" />
                                        <Text style={styles.verifyBtnText}>Verify</Text>
                                    </TouchableOpacity>
                                </View>
                            </View>
                        )}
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
    orderCard: { backgroundColor: '#fff', borderRadius: 12, padding: 16, marginBottom: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2 },
    orderHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
    orderId: { fontSize: 16, fontWeight: '600', color: '#333' },
    statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
    statusText: { color: '#fff', fontSize: 11, fontWeight: '500', textTransform: 'capitalize' },
    customerName: { fontSize: 15, fontWeight: '500', color: '#333', marginBottom: 4 },
    address: { fontSize: 13, color: '#666', marginBottom: 8 },
    itemsContainer: { marginBottom: 8 },
    itemText: { fontSize: 13, color: '#666' },
    moreItems: { fontSize: 12, color: '#999', fontStyle: 'italic' },
    orderFooter: { flexDirection: 'row', justifyContent: 'space-between', paddingTop: 8, borderTopWidth: 1, borderTopColor: '#f0f0f0' },
    amount: { fontSize: 16, fontWeight: 'bold', color: '#10b981' },
    date: { fontSize: 12, color: '#999' },
    detailsBtn: { flexDirection: 'row', alignItems: 'center', marginTop: 12 },
    detailsBtnText: { color: '#3b82f6', fontWeight: '500', fontSize: 13 },
    screenshotButton: { flexDirection: 'row', alignItems: 'center', marginTop: 8, gap: 6 },
    screenshotButtonText: { color: '#3b82f6', fontSize: 13, fontWeight: '500' },
    actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 },
    actionBtn: { paddingVertical: 8, paddingHorizontal: 14, borderRadius: 8, alignItems: 'center' },
    actionBtnText: { color: '#fff', fontSize: 12, fontWeight: '500' },
    emptyText: { textAlign: 'center', color: '#999', padding: 40 },
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
    modalContent: { backgroundColor: '#fff', borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20, maxHeight: '90%' },
    modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
    modalTitle: { fontSize: 18, fontWeight: '600', color: '#333' },
    screenshotImage: { width: '100%', height: 300, borderRadius: 12, backgroundColor: '#f0f0f0' },
    rejectInput: { borderWidth: 1, borderColor: '#ddd', borderRadius: 8, padding: 12, minHeight: 80, textAlignVertical: 'top', marginTop: 12 },
    verifyActions: { flexDirection: 'row', gap: 12, marginTop: 16 },
    verifyBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 14, borderRadius: 12, gap: 8 },
    verifyBtnText: { color: '#fff', fontSize: 16, fontWeight: '600' },
    detailSection: { marginBottom: 20, borderBottomWidth: 1, borderBottomColor: '#f0f0f0', paddingBottom: 16 },
    sectionLabel: { fontSize: 13, color: '#999', fontWeight: '600', textTransform: 'uppercase', marginBottom: 8 },
    detailText: { fontSize: 16, color: '#333' },
    detailSubText: { fontSize: 14, color: '#666', marginTop: 2 },
    detailItem: { flexDirection: 'row', alignItems: 'center', marginBottom: 12, gap: 12 },
    detailItemImage: { width: 50, height: 50, borderRadius: 8, backgroundColor: '#eee' },
    detailItemPlaceholder: { width: 50, height: 50, borderRadius: 8, backgroundColor: '#f0f0f0' },
    detailItemName: { fontSize: 15, fontWeight: '500', color: '#333' },
    detailItemPrice: { fontSize: 13, color: '#666' },
    detailItemTotal: { fontSize: 15, fontWeight: '600', color: '#333' },
    totalRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: '#f0f0f0' },
    totalLabel: { fontSize: 16, fontWeight: '600', color: '#333' },
    totalValue: { fontSize: 18, fontWeight: 'bold', color: '#10b981' },
});
