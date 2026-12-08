import React, { useState } from 'react';
import {
    View, Text, ScrollView, StyleSheet, TouchableOpacity,
    RefreshControl, Modal, TextInput, Image, Alert, ActivityIndicator,
} from 'react-native';
import { useSeller } from '@/contexts/SellerContext';
import { Ionicons } from '@expo/vector-icons';
import { api } from '@/lib/api';
import * as ImagePicker from 'expo-image-picker';

export default function SellerProductsScreen() {
    const { products, addProduct, updateProduct, deleteProduct, uploadProductImage, fetchProducts } = useSeller();
    const [refreshing, setRefreshing] = useState(false);
    const [showModal, setShowModal] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [form, setForm] = useState({ name: '', description: '', price: '', image: null as string | null, imageUri: undefined as string | undefined });
    const [submitting, setSubmitting] = useState(false);

    const onRefresh = async () => { setRefreshing(true); await fetchProducts(); setRefreshing(false); };

    const pickImage = async () => {
        const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, allowsEditing: true, aspect: [1, 1], quality: 0.7 });
        if (!result.canceled) setForm(p => ({ ...p, imageUri: result.assets[0].uri }));
    };

    const openAdd = () => {
        setEditingId(null);
        setForm({ name: '', description: '', price: '', image: null, imageUri: undefined });
        setShowModal(true);
    };

    const openEdit = (item: any) => {
        setEditingId(item._id);
        setForm({ name: item.name, description: item.description || '', price: item.price.toString(), image: item.image || null, imageUri: item.image ? api.image(item.image) : undefined });
        setShowModal(true);
    };

    const handleSubmit = async () => {
        if (!form.name || !form.price) { Alert.alert('Error', 'Name and Price are required'); return; }
        setSubmitting(true);
        try {
            let imagePath = form.image;
            if (form.imageUri && !form.imageUri.startsWith('http')) {
                const uploaded = await uploadProductImage({ uri: form.imageUri });
                if (uploaded) imagePath = uploaded;
            }
            const data = { name: form.name, description: form.description, price: parseFloat(form.price), image: imagePath, available: true };
            if (editingId) await updateProduct(editingId, data);
            else await addProduct(data);
            setShowModal(false);
        } finally { setSubmitting(false); }
    };

    const handleDelete = (id: string) => {
        Alert.alert('Delete Product', 'Are you sure?', [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Delete', style: 'destructive', onPress: () => deleteProduct(id) },
        ]);
    };

    return (
        <View style={styles.container}>
            <ScrollView style={styles.scrollView} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#10B981" />}>
                {products.length === 0 ? (
                    <View style={styles.emptyContainer}>
                        <Ionicons name="fast-food-outline" size={64} color="#ccc" />
                        <Text style={styles.emptyText}>No products yet</Text>
                        <Text style={styles.emptySubText}>Tap + to add your first product</Text>
                    </View>
                ) : (
                    products.map((item) => (
                        <View key={item._id} style={styles.itemCard}>
                            {item.image ? (
                                <Image source={{ uri: api.image(item.image) }} style={styles.itemImage} />
                            ) : (
                                <View style={styles.itemImagePlaceholder}>
                                    <Ionicons name="fast-food-outline" size={28} color="#999" />
                                </View>
                            )}
                            <View style={styles.itemInfo}>
                                <View style={styles.itemHeader}>
                                    <Text style={styles.itemName} numberOfLines={1}>{item.name}</Text>
                                    <View style={[styles.availBadge, { backgroundColor: item.available ? '#d1fae5' : '#fee2e2' }]}>
                                        <Text style={[styles.availText, { color: item.available ? '#10b981' : '#ef4444' }]}>
                                            {item.available ? 'Active' : 'Hidden'}
                                        </Text>
                                    </View>
                                </View>
                                {item.description ? <Text style={styles.itemDesc} numberOfLines={1}>{item.description}</Text> : null}
                                <Text style={styles.itemPrice}>{item.price} ETB</Text>
                            </View>
                            <View style={styles.itemActions}>
                                <TouchableOpacity style={styles.actionBtn} onPress={() => updateProduct(item._id, { available: !item.available })}>
                                    <Ionicons name={item.available ? 'eye-off-outline' : 'eye-outline'} size={20} color="#666" />
                                </TouchableOpacity>
                                <TouchableOpacity style={styles.actionBtn} onPress={() => openEdit(item)}>
                                    <Ionicons name="create-outline" size={20} color="#3b82f6" />
                                </TouchableOpacity>
                                <TouchableOpacity style={styles.actionBtn} onPress={() => handleDelete(item._id)}>
                                    <Ionicons name="trash-outline" size={20} color="#ef4444" />
                                </TouchableOpacity>
                            </View>
                        </View>
                    ))
                )}
                <View style={{ height: 100 }} />
            </ScrollView>

            <TouchableOpacity style={styles.fab} onPress={openAdd}>
                <Ionicons name="add" size={28} color="#fff" />
            </TouchableOpacity>

            <Modal visible={showModal} animationType="slide" transparent>
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>{editingId ? 'Edit Product' : 'Add Product'}</Text>
                            <TouchableOpacity onPress={() => setShowModal(false)}><Ionicons name="close" size={24} color="#333" /></TouchableOpacity>
                        </View>
                        <ScrollView>
                            <TouchableOpacity style={styles.imagePicker} onPress={pickImage}>
                                {form.imageUri ? (
                                    <Image source={{ uri: form.imageUri }} style={styles.previewImage} />
                                ) : (
                                    <View style={styles.imagePickerPlaceholder}>
                                        <Ionicons name="camera-outline" size={32} color="#999" />
                                        <Text style={styles.imagePickerText}>Tap to select image</Text>
                                    </View>
                                )}
                            </TouchableOpacity>
                            <TextInput style={styles.input} placeholder="Product Name *" value={form.name} onChangeText={v => setForm(p => ({ ...p, name: v }))} />
                            <TextInput style={[styles.input, { minHeight: 80 }]} placeholder="Description" value={form.description} onChangeText={v => setForm(p => ({ ...p, description: v }))} multiline textAlignVertical="top" />
                            <TextInput style={styles.input} placeholder="Price (ETB) *" value={form.price} onChangeText={v => setForm(p => ({ ...p, price: v }))} keyboardType="decimal-pad" />
                            <TouchableOpacity style={[styles.submitBtn, submitting && { opacity: 0.7 }]} onPress={handleSubmit} disabled={submitting}>
                                {submitting ? <ActivityIndicator color="#fff" /> : <Text style={styles.submitBtnText}>{editingId ? 'Update Product' : 'Add Product'}</Text>}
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
    scrollView: { flex: 1, padding: 16 },
    emptyContainer: { alignItems: 'center', paddingVertical: 80 },
    emptyText: { fontSize: 18, color: '#999', marginTop: 16, fontWeight: '500' },
    emptySubText: { fontSize: 14, color: '#ccc', marginTop: 8 },
    itemCard: { backgroundColor: '#fff', borderRadius: 12, padding: 12, marginBottom: 12, flexDirection: 'row', gap: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2, elevation: 2 },
    itemImage: { width: 76, height: 76, borderRadius: 10, backgroundColor: '#eee' },
    itemImagePlaceholder: { width: 76, height: 76, borderRadius: 10, backgroundColor: '#f0f0f0', justifyContent: 'center', alignItems: 'center' },
    itemInfo: { flex: 1, justifyContent: 'center' },
    itemHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
    itemName: { fontSize: 15, fontWeight: '600', color: '#333', flex: 1 },
    availBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8, marginLeft: 8 },
    availText: { fontSize: 11, fontWeight: '600' },
    itemDesc: { fontSize: 13, color: '#666', marginBottom: 4 },
    itemPrice: { fontSize: 15, fontWeight: 'bold', color: '#10b981' },
    itemActions: { justifyContent: 'center', gap: 4 },
    actionBtn: { width: 34, height: 34, justifyContent: 'center', alignItems: 'center', borderRadius: 8, backgroundColor: '#f5f5f5' },
    fab: { position: 'absolute', bottom: 24, right: 24, width: 56, height: 56, borderRadius: 28, backgroundColor: '#10b981', justifyContent: 'center', alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 8, elevation: 6 },
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
    modalContent: { backgroundColor: '#fff', borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20, maxHeight: '90%' },
    modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
    modalTitle: { fontSize: 18, fontWeight: '600', color: '#333' },
    imagePicker: { marginBottom: 16, borderRadius: 12, overflow: 'hidden', borderWidth: 2, borderColor: '#e5e7eb', borderStyle: 'dashed' },
    previewImage: { width: '100%', height: 200, resizeMode: 'cover' },
    imagePickerPlaceholder: { height: 120, justifyContent: 'center', alignItems: 'center', gap: 8 },
    imagePickerText: { fontSize: 14, color: '#999' },
    input: { borderWidth: 1, borderColor: '#e5e7eb', borderRadius: 12, padding: 14, marginBottom: 12, fontSize: 16, backgroundColor: '#f9fafb' },
    submitBtn: { backgroundColor: '#10b981', borderRadius: 12, paddingVertical: 16, alignItems: 'center', marginTop: 4 },
    submitBtnText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});
