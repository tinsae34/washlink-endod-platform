import React, { useState } from 'react';
import {
    View, Text, ScrollView, StyleSheet, TouchableOpacity,
    RefreshControl, Modal, TextInput, Image, Alert, ActivityIndicator,
} from 'react-native';
import { useAdmin } from '@/contexts/AdminContext';
import { Ionicons } from '@expo/vector-icons';
import { api } from '@/lib/api';
import * as ImagePicker from 'expo-image-picker';
import { Picker } from '@react-native-picker/picker';

export default function AdminMenuScreen() {
    const { menuItems, categories, createMenuItem, updateMenuItem, deleteMenuItem, createCategory, updateCategory, deleteCategory, uploadMenuImage, fetchAllData } = useAdmin();
    const [refreshing, setRefreshing] = useState(false);
    const [activeTab, setActiveTab] = useState<'menu' | 'categories'>('menu');
    const [showMenuModal, setShowMenuModal] = useState(false);
    const [editingMenuItem, setEditingMenuItem] = useState<string | null>(null);
    const [menuForm, setMenuForm] = useState({ name: '', description: '', price: '', category: '', image: null as string | null, imageUri: undefined as string | undefined });
    const [submitting, setSubmitting] = useState(false);
    const [showCategoryModal, setShowCategoryModal] = useState(false);
    const [editingCategory, setEditingCategory] = useState<string | null>(null);
    const [categoryForm, setCategoryForm] = useState({ name: '', description: '', image: null as any });

    const onRefresh = async () => { setRefreshing(true); await fetchAllData(); setRefreshing(false); };

    const pickImage = async (type: 'menu' | 'category') => {
        const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, allowsEditing: true, aspect: [1, 1], quality: 0.7 });
        if (!result.canceled) {
            if (type === 'menu') setMenuForm(p => ({ ...p, imageUri: result.assets[0].uri }));
            else setCategoryForm(p => ({ ...p, image: result.assets[0] }));
        }
    };

    const openAddMenuModal = () => {
        setEditingMenuItem(null);
        setMenuForm({ name: '', description: '', price: '', category: categories[0]?._id || '', image: null, imageUri: undefined });
        setShowMenuModal(true);
    };

    const openEditMenuModal = (item: any) => {
        setEditingMenuItem(item._id);
        setMenuForm({ name: item.name, description: item.description || '', price: item.price.toString(), category: item.category?._id || '', image: item.image || null, imageUri: item.image ? api.image(item.image) : undefined });
        setShowMenuModal(true);
    };

    const handleMenuSubmit = async () => {
        if (!menuForm.name || !menuForm.price) { Alert.alert('Error', 'Name and Price are required'); return; }
        setSubmitting(true);
        try {
            let imagePath = menuForm.image;
            if (menuForm.imageUri && !menuForm.imageUri.startsWith('http')) {
                const uploaded = await uploadMenuImage({ uri: menuForm.imageUri });
                if (uploaded) imagePath = uploaded;
            }
            const data = { name: menuForm.name, description: menuForm.description, price: parseFloat(menuForm.price), category: menuForm.category || undefined, image: imagePath, available: true };
            if (editingMenuItem) await updateMenuItem(editingMenuItem, data);
            else await createMenuItem(data);
            setShowMenuModal(false);
        } finally { setSubmitting(false); }
    };

    const handleCategorySubmit = async () => {
        if (!categoryForm.name) { Alert.alert('Error', 'Name is required'); return; }
        setSubmitting(true);
        try {
            const formData = new FormData();
            formData.append('name', categoryForm.name);
            formData.append('description', categoryForm.description);
            if (categoryForm.image) formData.append('image', { uri: categoryForm.image.uri, type: 'image/jpeg', name: 'category.jpg' } as any);
            if (editingCategory) await updateCategory(editingCategory, formData);
            else await createCategory(formData);
            setShowCategoryModal(false);
        } finally { setSubmitting(false); }
    };

    return (
        <View style={styles.container}>
            <View style={styles.tabs}>
                <TouchableOpacity style={[styles.tab, activeTab === 'menu' && styles.activeTab]} onPress={() => setActiveTab('menu')}>
                    <Text style={[styles.tabText, activeTab === 'menu' && styles.activeTabText]}>Menu Items ({menuItems.length})</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.tab, activeTab === 'categories' && styles.activeTab]} onPress={() => setActiveTab('categories')}>
                    <Text style={[styles.tabText, activeTab === 'categories' && styles.activeTabText]}>Categories ({categories.length})</Text>
                </TouchableOpacity>
            </View>

            <ScrollView style={styles.scrollView} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#10B981" />}>
                {activeTab === 'menu' ? menuItems.map((item) => (
                    <View key={item._id} style={styles.itemCard}>
                        <View style={styles.itemRow}>
                            {item.image ? (
                                <Image source={{ uri: api.image(item.image) }} style={styles.itemImage} />
                            ) : (
                                <View style={styles.itemImagePlaceholder}><Ionicons name="fast-food-outline" size={24} color="#999" /></View>
                            )}
                            <View style={styles.itemInfo}>
                                <View style={styles.headerRow}>
                                    <Text style={styles.itemName}>{item.name}</Text>
                                    <View style={[styles.availBadge, { backgroundColor: item.available ? '#10b981' : '#ef4444' }]}>
                                        <Text style={styles.availText}>{item.available ? 'Active' : 'Hidden'}</Text>
                                    </View>
                                </View>
                                <Text style={styles.itemDesc} numberOfLines={1}>{item.description}</Text>
                                <View style={styles.itemMeta}>
                                    <Text style={styles.itemPrice}>{item.price} ETB</Text>
                                    {item.category && <Text style={styles.catBadge}>{item.category.name}</Text>}
                                </View>
                            </View>
                        </View>
                        <View style={styles.itemActions}>
                            <TouchableOpacity style={styles.actionBtn} onPress={() => updateMenuItem(item._id, { available: !item.available })}>
                                <Ionicons name={item.available ? 'eye-off-outline' : 'eye-outline'} size={20} color="#666" />
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.actionBtn} onPress={() => openEditMenuModal(item)}>
                                <Ionicons name="create-outline" size={20} color="#3b82f6" />
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.actionBtn} onPress={() => Alert.alert('Delete', 'Are you sure?', [{ text: 'Cancel', style: 'cancel' }, { text: 'Delete', style: 'destructive', onPress: () => deleteMenuItem(item._id) }])}>
                                <Ionicons name="trash-outline" size={20} color="#ef4444" />
                            </TouchableOpacity>
                        </View>
                    </View>
                )) : categories.map((cat) => (
                    <View key={cat._id} style={styles.catCard}>
                        {cat.image && <Image source={{ uri: api.image(cat.image) }} style={styles.catImage} />}
                        <View style={{ flex: 1 }}>
                            <Text style={styles.catName}>{cat.name}</Text>
                            {cat.description && <Text style={styles.catDesc}>{cat.description}</Text>}
                        </View>
                        <View style={styles.itemActions}>
                            <TouchableOpacity style={styles.actionBtn} onPress={() => { setEditingCategory(cat._id); setCategoryForm({ name: cat.name, description: cat.description || '', image: null }); setShowCategoryModal(true); }}>
                                <Ionicons name="create-outline" size={20} color="#3b82f6" />
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.actionBtn} onPress={() => Alert.alert('Delete', 'Are you sure?', [{ text: 'Cancel', style: 'cancel' }, { text: 'Delete', style: 'destructive', onPress: () => deleteCategory(cat._id) }])}>
                                <Ionicons name="trash-outline" size={20} color="#ef4444" />
                            </TouchableOpacity>
                        </View>
                    </View>
                ))}
                <View style={{ height: 100 }} />
            </ScrollView>

            <TouchableOpacity style={styles.fab} onPress={activeTab === 'menu' ? openAddMenuModal : () => { setEditingCategory(null); setCategoryForm({ name: '', description: '', image: null }); setShowCategoryModal(true); }}>
                <Ionicons name="add" size={28} color="#fff" />
            </TouchableOpacity>

            {/* Menu Modal */}
            <Modal visible={showMenuModal} animationType="slide" transparent>
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>{editingMenuItem ? 'Edit Item' : 'Add Menu Item'}</Text>
                            <TouchableOpacity onPress={() => setShowMenuModal(false)}><Ionicons name="close" size={24} color="#333" /></TouchableOpacity>
                        </View>
                        <ScrollView>
                            <TouchableOpacity style={styles.imagePicker} onPress={() => pickImage('menu')}>
                                {menuForm.imageUri ? (
                                    <Image source={{ uri: menuForm.imageUri }} style={styles.previewImage} />
                                ) : (
                                    <View style={styles.imagePickerPlaceholder}>
                                        <Ionicons name="camera-outline" size={32} color="#999" />
                                        <Text style={styles.imagePickerText}>Tap to select image</Text>
                                    </View>
                                )}
                            </TouchableOpacity>
                            <TextInput style={styles.input} placeholder="Item Name *" value={menuForm.name} onChangeText={v => setMenuForm(p => ({ ...p, name: v }))} />
                            <TextInput style={styles.input} placeholder="Description" value={menuForm.description} onChangeText={v => setMenuForm(p => ({ ...p, description: v }))} multiline />
                            <TextInput style={styles.input} placeholder="Price (ETB) *" value={menuForm.price} onChangeText={v => setMenuForm(p => ({ ...p, price: v }))} keyboardType="decimal-pad" />
                            {categories.length > 0 && (
                                <View style={styles.pickerContainer}>
                                    <Picker selectedValue={menuForm.category} onValueChange={v => setMenuForm(p => ({ ...p, category: v }))}>
                                        {categories.map(c => <Picker.Item key={c._id} label={c.name} value={c._id} />)}
                                    </Picker>
                                </View>
                            )}
                            <TouchableOpacity style={[styles.submitBtn, submitting && { opacity: 0.7 }]} onPress={handleMenuSubmit} disabled={submitting}>
                                {submitting ? <ActivityIndicator color="#fff" /> : <Text style={styles.submitBtnText}>{editingMenuItem ? 'Update Item' : 'Add Item'}</Text>}
                            </TouchableOpacity>
                        </ScrollView>
                    </View>
                </View>
            </Modal>

            {/* Category Modal */}
            <Modal visible={showCategoryModal} animationType="slide" transparent>
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>{editingCategory ? 'Edit Category' : 'Add Category'}</Text>
                            <TouchableOpacity onPress={() => setShowCategoryModal(false)}><Ionicons name="close" size={24} color="#333" /></TouchableOpacity>
                        </View>
                        <TouchableOpacity style={styles.imagePicker} onPress={() => pickImage('category')}>
                            {categoryForm.image ? (
                                <Image source={{ uri: categoryForm.image.uri }} style={styles.previewImage} />
                            ) : (
                                <View style={styles.imagePickerPlaceholder}>
                                    <Ionicons name="camera-outline" size={32} color="#999" />
                                    <Text style={styles.imagePickerText}>Tap to select image</Text>
                                </View>
                            )}
                        </TouchableOpacity>
                        <TextInput style={styles.input} placeholder="Category Name *" value={categoryForm.name} onChangeText={v => setCategoryForm(p => ({ ...p, name: v }))} />
                        <TextInput style={styles.input} placeholder="Description" value={categoryForm.description} onChangeText={v => setCategoryForm(p => ({ ...p, description: v }))} multiline />
                        <TouchableOpacity style={[styles.submitBtn, submitting && { opacity: 0.7 }]} onPress={handleCategorySubmit} disabled={submitting}>
                            {submitting ? <ActivityIndicator color="#fff" /> : <Text style={styles.submitBtnText}>{editingCategory ? 'Update Category' : 'Add Category'}</Text>}
                        </TouchableOpacity>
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
    itemCard: { backgroundColor: '#fff', borderRadius: 12, padding: 12, marginBottom: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2, elevation: 2 },
    itemRow: { flexDirection: 'row', gap: 12 },
    itemImage: { width: 70, height: 70, borderRadius: 10, backgroundColor: '#eee' },
    itemImagePlaceholder: { width: 70, height: 70, borderRadius: 10, backgroundColor: '#f0f0f0', justifyContent: 'center', alignItems: 'center' },
    itemInfo: { flex: 1 },
    headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
    itemName: { fontSize: 15, fontWeight: '600', color: '#333', flex: 1 },
    availBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8, marginLeft: 8 },
    availText: { color: '#fff', fontSize: 11, fontWeight: '500' },
    itemDesc: { fontSize: 13, color: '#666', marginTop: 2 },
    itemMeta: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 },
    itemPrice: { fontSize: 14, fontWeight: 'bold', color: '#10b981' },
    catBadge: { fontSize: 11, backgroundColor: '#f0f0f0', color: '#666', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8 },
    itemActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 4, marginTop: 8 },
    actionBtn: { width: 36, height: 36, justifyContent: 'center', alignItems: 'center', borderRadius: 8, backgroundColor: '#f5f5f5' },
    catCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 12, padding: 12, marginBottom: 12, gap: 12 },
    catImage: { width: 56, height: 56, borderRadius: 8, backgroundColor: '#eee' },
    catName: { fontSize: 15, fontWeight: '600', color: '#333' },
    catDesc: { fontSize: 13, color: '#666', marginTop: 2 },
    fab: { position: 'absolute', bottom: 24, right: 24, width: 56, height: 56, borderRadius: 28, backgroundColor: '#10b981', justifyContent: 'center', alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 8, elevation: 6 },
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
    modalContent: { backgroundColor: '#fff', borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20, maxHeight: '90%' },
    modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
    modalTitle: { fontSize: 18, fontWeight: '600', color: '#333' },
    imagePicker: { marginBottom: 16, borderRadius: 12, overflow: 'hidden', borderWidth: 2, borderColor: '#e5e7eb', borderStyle: 'dashed' },
    previewImage: { width: '100%', height: 180, resizeMode: 'cover' },
    imagePickerPlaceholder: { height: 120, justifyContent: 'center', alignItems: 'center', gap: 8 },
    imagePickerText: { fontSize: 14, color: '#999' },
    input: { borderWidth: 1, borderColor: '#e5e7eb', borderRadius: 12, padding: 14, marginBottom: 12, fontSize: 16, backgroundColor: '#f9fafb' },
    pickerContainer: { borderWidth: 1, borderColor: '#e5e7eb', borderRadius: 12, marginBottom: 12, overflow: 'hidden', backgroundColor: '#f9fafb' },
    submitBtn: { backgroundColor: '#10b981', borderRadius: 12, paddingVertical: 16, alignItems: 'center', marginTop: 8 },
    submitBtnText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});
