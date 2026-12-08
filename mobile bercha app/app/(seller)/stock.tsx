import React, { useState } from 'react';
import {
    View, Text, ScrollView, StyleSheet, TouchableOpacity,
    RefreshControl, Modal, TextInput, Switch,
} from 'react-native';
import { useSeller } from '@/contexts/SellerContext';
import { Ionicons } from '@expo/vector-icons';

export default function SellerStockScreen() {
    const { products, updateStock, fetchProducts } = useSeller();
    const [refreshing, setRefreshing] = useState(false);
    const [search, setSearch] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [selectedProduct, setSelectedProduct] = useState<any>(null);
    const [quantity, setQuantity] = useState('');

    const onRefresh = async () => { setRefreshing(true); await fetchProducts(); setRefreshing(false); };

    const filtered = products.filter(p =>
        p.name.toLowerCase().includes(search.toLowerCase())
    );

    const openUpdateModal = (product: any) => {
        setSelectedProduct(product);
        setQuantity(String(product.stock?.quantity ?? 0));
        setShowModal(true);
    };

    const handleUpdateStock = async () => {
        if (!selectedProduct) return;
        await updateStock(selectedProduct._id, { quantity: parseInt(quantity) || 0 });
        setShowModal(false);
        setSelectedProduct(null);
    };

    const handleToggleAvailability = async (product: any) => {
        await updateStock(product._id, { available: !product.available });
    };

    return (
        <View style={styles.container}>
            <View style={styles.searchContainer}>
                <Ionicons name="search-outline" size={20} color="#999" />
                <TextInput
                    style={styles.searchInput}
                    placeholder="Search products..."
                    value={search}
                    onChangeText={setSearch}
                    placeholderTextColor="#999"
                />
                {search.length > 0 && (
                    <TouchableOpacity onPress={() => setSearch('')}>
                        <Ionicons name="close-circle" size={20} color="#999" />
                    </TouchableOpacity>
                )}
            </View>

            <ScrollView
                style={styles.scrollView}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#10B981" />}
            >
                {filtered.length === 0 ? (
                    <View style={styles.emptyContainer}>
                        <Ionicons name="cube-outline" size={64} color="#ccc" />
                        <Text style={styles.emptyText}>No products found</Text>
                    </View>
                ) : (
                    filtered.map((product) => (
                        <View key={product._id} style={styles.stockCard}>
                            <View style={styles.productInfo}>
                                <Text style={styles.productName}>{product.name}</Text>
                                <Text style={styles.productPrice}>{product.price} ETB</Text>
                            </View>
                            <View style={styles.stockControls}>
                                <View style={styles.availabilityRow}>
                                    <Text style={styles.controlLabel}>Available</Text>
                                    <Switch
                                        value={product.available}
                                        onValueChange={() => handleToggleAvailability(product)}
                                        trackColor={{ false: '#e5e7eb', true: '#6ee7b7' }}
                                        thumbColor={product.available ? '#10b981' : '#9ca3af'}
                                    />
                                </View>
                                <View style={styles.quantityRow}>
                                    <View style={styles.quantityInfo}>
                                        <Text style={styles.controlLabel}>Stock</Text>
                                        <Text style={styles.quantityValue}>
                                            {product.stock?.quantity ?? 'N/A'}
                                        </Text>
                                    </View>
                                    <TouchableOpacity
                                        style={styles.updateBtn}
                                        onPress={() => openUpdateModal(product)}
                                    >
                                        <Ionicons name="create-outline" size={16} color="#fff" />
                                        <Text style={styles.updateBtnText}>Update</Text>
                                    </TouchableOpacity>
                                </View>
                            </View>
                        </View>
                    ))
                )}
                <View style={{ height: 40 }} />
            </ScrollView>

            <Modal visible={showModal} animationType="slide" transparent>
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Update Stock</Text>
                            <TouchableOpacity onPress={() => setShowModal(false)}>
                                <Ionicons name="close" size={24} color="#333" />
                            </TouchableOpacity>
                        </View>
                        <Text style={styles.modalProductName}>{selectedProduct?.name}</Text>
                        <Text style={styles.inputLabel}>Quantity</Text>
                        <TextInput
                            style={styles.input}
                            value={quantity}
                            onChangeText={setQuantity}
                            keyboardType="numeric"
                            placeholder="Enter quantity"
                        />
                        <TouchableOpacity style={styles.submitBtn} onPress={handleUpdateStock}>
                            <Text style={styles.submitBtnText}>Update Stock</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f5f5f5' },
    searchContainer: {
        flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff',
        margin: 16, marginBottom: 8, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10,
        gap: 10, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2, elevation: 2,
    },
    searchInput: { flex: 1, fontSize: 16, color: '#333' },
    scrollView: { flex: 1, paddingHorizontal: 16 },
    emptyContainer: { alignItems: 'center', paddingVertical: 80 },
    emptyText: { fontSize: 16, color: '#999', marginTop: 16 },
    stockCard: {
        backgroundColor: '#fff', borderRadius: 12, padding: 16, marginBottom: 12,
        shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2, elevation: 2,
    },
    productInfo: { marginBottom: 12, borderBottomWidth: 1, borderBottomColor: '#f0f0f0', paddingBottom: 12 },
    productName: { fontSize: 16, fontWeight: '600', color: '#333', marginBottom: 4 },
    productPrice: { fontSize: 14, color: '#10b981', fontWeight: '500' },
    stockControls: { gap: 10 },
    availabilityRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    quantityRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    controlLabel: { fontSize: 14, color: '#666', fontWeight: '500' },
    quantityInfo: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    quantityValue: { fontSize: 16, fontWeight: '700', color: '#333' },
    updateBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#10b981', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 8 },
    updateBtnText: { color: '#fff', fontSize: 13, fontWeight: '600' },
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
    modalContent: { backgroundColor: '#fff', borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 24 },
    modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
    modalTitle: { fontSize: 20, fontWeight: 'bold', color: '#333' },
    modalProductName: { fontSize: 16, color: '#666', marginBottom: 16 },
    inputLabel: { fontSize: 14, fontWeight: '600', color: '#333', marginBottom: 8 },
    input: { borderWidth: 1, borderColor: '#e5e7eb', borderRadius: 12, padding: 14, marginBottom: 16, fontSize: 18, backgroundColor: '#f9fafb', textAlign: 'center', fontWeight: 'bold' },
    submitBtn: { backgroundColor: '#10b981', borderRadius: 12, paddingVertical: 16, alignItems: 'center' },
    submitBtnText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});
