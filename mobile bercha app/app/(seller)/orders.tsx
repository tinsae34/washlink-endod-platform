import React, { useState } from 'react';
import {
    View, Text, ScrollView, StyleSheet, TouchableOpacity,
    RefreshControl, Modal, Image,
} from 'react-native';
import { useSeller } from '@/contexts/SellerContext';
import { Ionicons } from '@expo/vector-icons';
import { api } from '@/lib/api';

export default function SellerOrdersScreen() {
    const { orders, fetchOrders } = useSeller();
    const [refreshing, setRefreshing] = useState(false);
    const [selectedOrder, setSelectedOrder] = useState<any>(null);

    const onRefresh = async () => { setRefreshing(true); await fetchOrders(); setRefreshing(false); };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'pending': return '#f59e0b';
            case 'confirmed': return '#10b981';
            case 'preparing': return '#8b5cf6';
            case 'ready_for_pickup': return '#06b6d4';
            case 'out_for_delivery': return '#0ea5e9';
            case 'delivered': return '#22c55e';
            case 'cancelled': return '#ef4444';
            default: return '#6b7280';
        }
    };

    return (
        <View style={styles.container}>
            <ScrollView
                style={styles.scrollView}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#10B981" />}
            >
                {orders.length === 0 ? (
                    <View style={styles.emptyContainer}>
                        <Ionicons name="receipt-outline" size={64} color="#ccc" />
                        <Text style={styles.emptyText}>No orders yet</Text>
                    </View>
                ) : (
                    orders.map((order: any) => (
                        <TouchableOpacity key={order._id} style={styles.orderCard} onPress={() => setSelectedOrder(order)}>
                            <View style={styles.orderHeader}>
                                <Text style={styles.orderId}>#{order._id.slice(-6)}</Text>
                                <View style={[styles.statusBadge, { backgroundColor: getStatusColor(order.status) }]}>
                                    <Text style={styles.statusText}>{order.status.replace(/_/g, ' ')}</Text>
                                </View>
                            </View>
                            <View style={styles.itemsList}>
                                {order.items
                                    .filter((item: any) => item.menu?.seller === order.sellerId || true)
                                    .slice(0, 2)
                                    .map((item: any, idx: number) => (
                                        <Text key={idx} style={styles.itemLine}>
                                            • {item.menu?.name} × {item.quantity}
                                        </Text>
                                    ))}
                            </View>
                            <View style={styles.orderFooter}>
                                <Text style={styles.totalAmount}>{order.totalAmount} ETB</Text>
                                <Text style={styles.orderDate}>{new Date(order.createdAt).toLocaleDateString()}</Text>
                            </View>
                            <View style={styles.viewRow}>
                                <Text style={styles.viewDetails}>View Details</Text>
                                <Ionicons name="chevron-forward" size={16} color="#3b82f6" />
                            </View>
                        </TouchableOpacity>
                    ))
                )}
                <View style={{ height: 40 }} />
            </ScrollView>

            {/* Order Details Modal */}
            <Modal visible={!!selectedOrder} animationType="slide" transparent>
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
                                    <Text style={styles.detailLabel}>Order ID</Text>
                                    <Text style={styles.detailValue}>#{selectedOrder._id.slice(-8)}</Text>
                                </View>
                                <View style={styles.detailSection}>
                                    <Text style={styles.detailLabel}>Status</Text>
                                    <View style={[styles.statusBadge, { backgroundColor: getStatusColor(selectedOrder.status), alignSelf: 'flex-start' }]}>
                                        <Text style={styles.statusText}>{selectedOrder.status.replace(/_/g, ' ')}</Text>
                                    </View>
                                </View>
                                <View style={styles.detailSection}>
                                    <Text style={styles.detailLabel}>Delivery Address</Text>
                                    <Text style={styles.detailValue}>{selectedOrder.address}</Text>
                                </View>
                                <View style={styles.detailSection}>
                                    <Text style={styles.detailLabel}>Items</Text>
                                    {selectedOrder.items.map((item: any, idx: number) => (
                                        <View key={idx} style={styles.detailItem}>
                                            {item.menu?.image ? (
                                                <Image source={{ uri: api.image(item.menu.image) }} style={styles.itemImage} />
                                            ) : (
                                                <View style={styles.itemImagePlaceholder}>
                                                    <Ionicons name="fast-food-outline" size={18} color="#ccc" />
                                                </View>
                                            )}
                                            <View style={{ flex: 1 }}>
                                                <Text style={styles.itemName}>{item.menu?.name}</Text>
                                                <Text style={styles.itemQty}>{item.quantity} × {item.price} ETB</Text>
                                            </View>
                                            <Text style={styles.itemTotal}>{item.quantity * item.price} ETB</Text>
                                        </View>
                                    ))}
                                </View>
                                <View style={styles.totalRow}>
                                    <Text style={styles.totalLabel}>Total</Text>
                                    <Text style={styles.totalValue}>{selectedOrder.totalAmount} ETB</Text>
                                </View>
                                <View style={{ height: 40 }} />
                            </ScrollView>
                        )}
                    </View>
                </View>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f5f5f5' },
    scrollView: { flex: 1, padding: 16 },
    emptyContainer: { alignItems: 'center', paddingVertical: 80 },
    emptyText: { fontSize: 16, color: '#999', marginTop: 16 },
    orderCard: {
        backgroundColor: '#fff', borderRadius: 12, padding: 16, marginBottom: 12,
        shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2, elevation: 2,
    },
    orderHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
    orderId: { fontSize: 15, fontWeight: '700', color: '#333' },
    statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
    statusText: { color: '#fff', fontSize: 11, fontWeight: '600', textTransform: 'capitalize' },
    itemsList: { marginBottom: 10 },
    itemLine: { fontSize: 13, color: '#555', marginBottom: 3 },
    orderFooter: { flexDirection: 'row', justifyContent: 'space-between', paddingTop: 10, borderTopWidth: 1, borderTopColor: '#f0f0f0' },
    totalAmount: { fontSize: 15, fontWeight: '700', color: '#10b981' },
    orderDate: { fontSize: 12, color: '#999' },
    viewRow: { flexDirection: 'row', alignItems: 'center', marginTop: 10 },
    viewDetails: { fontSize: 13, color: '#3b82f6', fontWeight: '500' },
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
    modalContent: { backgroundColor: '#fff', borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20, maxHeight: '90%' },
    modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
    modalTitle: { fontSize: 18, fontWeight: '700', color: '#333' },
    detailSection: { marginBottom: 16, paddingBottom: 16, borderBottomWidth: 1, borderBottomColor: '#f0f0f0' },
    detailLabel: { fontSize: 12, color: '#999', fontWeight: '600', textTransform: 'uppercase', marginBottom: 6 },
    detailValue: { fontSize: 15, color: '#333' },
    detailItem: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 10 },
    itemImage: { width: 46, height: 46, borderRadius: 8, backgroundColor: '#eee' },
    itemImagePlaceholder: { width: 46, height: 46, borderRadius: 8, backgroundColor: '#f0f0f0', justifyContent: 'center', alignItems: 'center' },
    itemName: { fontSize: 14, fontWeight: '600', color: '#333' },
    itemQty: { fontSize: 13, color: '#666' },
    itemTotal: { fontSize: 14, fontWeight: '600', color: '#333' },
    totalRow: { flexDirection: 'row', justifyContent: 'space-between', paddingTop: 12, borderTopWidth: 2, borderTopColor: '#f0f0f0' },
    totalLabel: { fontSize: 16, fontWeight: '600', color: '#333' },
    totalValue: { fontSize: 18, fontWeight: 'bold', color: '#10b981' },
});
