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
    Image,
    Alert,
    Platform,
    ActivityIndicator
} from 'react-native';
import { useAdmin } from '@/contexts/AdminContext';
import { Ionicons } from '@expo/vector-icons';
import { api } from '@/lib/api';
import * as ImagePicker from 'expo-image-picker';
import { Picker } from '@react-native-picker/picker';

// Types for form state
interface MenuItemForm {
    name: string;
    description: string;
    price: string;
    category: string;
    image: string | null;
    imageUri?: string; // Local URI for preview
}

interface CategoryForm {
    name: string;
    description: string;
    image: any | null; // ImagePicker result
}

export default function MenuScreen() {
    const {
        menuItems,
        categories,
        createMenuItem,
        updateMenuItem,
        deleteMenuItem,
        createCategory,
        updateCategory,
        deleteCategory,
        uploadMenuImage,
        fetchAllData,
        loading
    } = useAdmin();

    const [refreshing, setRefreshing] = useState(false);
    const [activeTab, setActiveTab] = useState<'menu' | 'categories'>('menu');

    // Menu Modal State
    const [showMenuModal, setShowMenuModal] = useState(false);
    const [editingMenuItem, setEditingMenuItem] = useState<string | null>(null);
    const [menuForm, setMenuForm] = useState<MenuItemForm>({
        name: '',
        description: '',
        price: '',
        category: '',
        image: null,
    });
    const [submitting, setSubmitting] = useState(false);

    // Category Modal State
    const [showCategoryModal, setShowCategoryModal] = useState(false);
    const [editingCategory, setEditingCategory] = useState<string | null>(null);
    const [categoryForm, setCategoryForm] = useState<CategoryForm>({
        name: '',
        description: '',
        image: null
    });

    const onRefresh = async () => {
        setRefreshing(true);
        await fetchAllData();
        setRefreshing(false);
    };

    // --- Image Picker ---
    const pickImage = async (type: 'menu' | 'category') => {
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: type === 'category' ? [4, 3] : [1, 1],
            quality: 0.7,
        });

        if (!result.canceled) {
            if (type === 'menu') {
                setMenuForm(prev => ({ ...prev, imageUri: result.assets[0].uri }));
            } else {
                setCategoryForm(prev => ({ ...prev, image: result.assets[0] }));
            }
        }
    };

    // --- Menu Actions ---
    const openAddMenuModal = () => {
        setEditingMenuItem(null);
        setMenuForm({ name: '', description: '', price: '', category: categories[0]?._id || '', image: null });
        setShowMenuModal(true);
    };

    const openEditMenuModal = (item: any) => {
        setEditingMenuItem(item._id);
        setMenuForm({
            name: item.name,
            description: item.description || '',
            price: item.price.toString(),
            category: item.category?._id || '',
            image: item.image || null,
            imageUri: item.image ? api.image(item.image) : undefined
        });
        setShowMenuModal(true);
    };

    const handleMenuSubmit = async () => {
        if (!menuForm.name || !menuForm.price) {
            Alert.alert('Error', 'Name and Price are required');
            return;
        }

        setSubmitting(true);
        try {
            let imagePath = menuForm.image;

            // Upload image if changed (local URI present and different from existing)
            if (menuForm.imageUri && !menuForm.imageUri.startsWith('http')) {
                const uploadedPath = await uploadMenuImage({ uri: menuForm.imageUri });
                if (uploadedPath) imagePath = uploadedPath;
            }

            const data = {
                name: menuForm.name,
                description: menuForm.description,
                price: parseFloat(menuForm.price),
                category: menuForm.category || undefined,
                image: imagePath,
                available: true // Default to available on create/edit
            };

            if (editingMenuItem) {
                await updateMenuItem(editingMenuItem, data);
            } else {
                await createMenuItem(data);
            }
            setShowMenuModal(false);
        } catch (error) {
            console.error(error);
        } finally {
            setSubmitting(false);
        }
    };

    const handleDeleteMenu = (id: string) => {
        Alert.alert('Delete Item', 'Are you sure?', [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Delete', style: 'destructive', onPress: () => deleteMenuItem(id) }
        ]);
    };

    // --- Category Actions ---
    const openAddCategoryModal = () => {
        setEditingCategory(null);
        setCategoryForm({ name: '', description: '', image: null });
        setShowCategoryModal(true);
    };

    const openEditCategoryModal = (cat: any) => {
        setEditingCategory(cat._id);
        setCategoryForm({
            name: cat.name,
            description: cat.description || '',
            image: null // We don't preload the file object, just let user pick new one if needed
        });
        // We could store existing image URL for preview, but sticking to simple flow
        setShowCategoryModal(true);
    };

    const handleCategorySubmit = async () => {
        if (!categoryForm.name) {
            Alert.alert('Error', 'Name is required');
            return;
        }

        setSubmitting(true);
        try {
            const formData = new FormData();
            formData.append('name', categoryForm.name);
            formData.append('description', categoryForm.description);

            if (categoryForm.image) {
                formData.append('image', {
                    uri: categoryForm.image.uri,
                    type: 'image/jpeg',
                    name: 'category.jpg',
                } as any);
            }

            if (editingCategory) {
                await updateCategory(editingCategory, formData);
            } else {
                await createCategory(formData);
            }
            setShowCategoryModal(false);
        } catch (error) {
            console.error(error);
        } finally {
            setSubmitting(false);
        }
    };

    const handleDeleteCategory = (id: string) => {
        Alert.alert('Delete Category', 'Are you sure?', [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Delete', style: 'destructive', onPress: () => deleteCategory(id) }
        ]);
    };

    return (
        <View style={styles.container}>
            {/* Tabs */}
            <View style={styles.tabs}>
                <TouchableOpacity
                    style={[styles.tab, activeTab === 'menu' && styles.activeTab]}
                    onPress={() => setActiveTab('menu')}
                >
                    <Text style={[styles.tabText, activeTab === 'menu' && styles.activeTabText]}>
                        Menu Items ({menuItems.length})
                    </Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.tab, activeTab === 'categories' && styles.activeTab]}
                    onPress={() => setActiveTab('categories')}
                >
                    <Text style={[styles.tabText, activeTab === 'categories' && styles.activeTabText]}>
                        Categories ({categories.length})
                    </Text>
                </TouchableOpacity>
            </View>

            <ScrollView
                style={styles.scrollView}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#10B981" />
                }
            >
                {activeTab === 'menu' ? (
                    menuItems.map((item) => (
                        <View key={item._id} style={styles.itemCard}>
                            <View style={styles.itemRow}>
                                {item.image ? (
                                    <Image source={{ uri: api.image(item.image) }} style={styles.itemImage} />
                                ) : (
                                    <View style={styles.itemImagePlaceholder}>
                                        <Ionicons name="fast-food-outline" size={24} color="#999" />
                                    </View>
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
                                        {item.category && (
                                            <Text style={styles.catBadge}>{item.category.name}</Text>
                                        )}
                                    </View>
                                    {item.seller && (
                                        <Text style={styles.sellerText}>Seller: {(item.seller as any)?.name || 'Unknown'}</Text>
                                    )}
                                </View>
                            </View>
                            <View style={styles.itemActions}>
                                <TouchableOpacity
                                    style={styles.actionBtn}
                                    onPress={() => updateMenuItem(item._id, { available: !item.available })}
                                >
                                    <Ionicons name={item.available ? 'eye-off-outline' : 'eye-outline'} size={20} color="#666" />
                                </TouchableOpacity>
                                <TouchableOpacity
                                    style={styles.actionBtn}
                                    onPress={() => openEditMenuModal(item)}
                                >
                                    <Ionicons name="create-outline" size={20} color="#3b82f6" />
                                </TouchableOpacity>
                                <TouchableOpacity
                                    style={styles.actionBtn}
                                    onPress={() => handleDeleteMenu(item._id)}
                                >
                                    <Ionicons name="trash-outline" size={20} color="#ef4444" />
                                </TouchableOpacity>
                            </View>
                        </View>
                    ))
                ) : (
                    categories.map((cat) => (
                        <View key={cat._id} style={styles.categoryCard}>
                            <View style={styles.catRow}>
                                {cat.image ? (
                                    <Image source={{ uri: api.image(cat.image) }} style={styles.catImage} />
                                ) : (
                                    <View style={styles.catImagePlaceholder}>
                                        <Ionicons name="grid-outline" size={20} color="#999" />
                                    </View>
                                )}
                                <View style={{ flex: 1, marginLeft: 12 }}>
                                    <Text style={styles.categoryName}>{cat.name}</Text>
                                    <Text style={styles.categoryDesc}>{cat.description}</Text>
                                </View>
                            </View>
                            <View style={styles.itemActions}>
                                <TouchableOpacity
                                    style={styles.actionBtn}
                                    onPress={() => openEditCategoryModal(cat)}
                                >
                                    <Ionicons name="create-outline" size={20} color="#3b82f6" />
                                </TouchableOpacity>
                                <TouchableOpacity
                                    style={styles.actionBtn}
                                    onPress={() => handleDeleteCategory(cat._id)}
                                >
                                    <Ionicons name="trash-outline" size={20} color="#ef4444" />
                                </TouchableOpacity>
                            </View>
                        </View>
                    ))
                )}
                <View style={{ height: 100 }} />
            </ScrollView>

            {/* Main FAB */}
            <TouchableOpacity
                style={styles.fab}
                onPress={activeTab === 'menu' ? openAddMenuModal : openAddCategoryModal}
            >
                <Ionicons name="add" size={24} color="#fff" />
            </TouchableOpacity>

            {/* Menu Modal */}
            <Modal visible={showMenuModal} animationType="slide" transparent>
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>{editingMenuItem ? 'Edit Menu Item' : 'New Menu Item'}</Text>
                            <TouchableOpacity onPress={() => setShowMenuModal(false)}>
                                <Ionicons name="close" size={24} color="#333" />
                            </TouchableOpacity>
                        </View>
                        <ScrollView>
                            <TouchableOpacity style={styles.imagePicker} onPress={() => pickImage('menu')}>
                                {menuForm.imageUri ? (
                                    <Image source={{ uri: menuForm.imageUri }} style={styles.previewImage} />
                                ) : (
                                    <View style={styles.uploadPlaceholder}>
                                        <Ionicons name="camera-outline" size={30} color="#666" />
                                        <Text style={{ color: '#666', marginTop: 4 }}>Add Image</Text>
                                    </View>
                                )}
                            </TouchableOpacity>

                            <TextInput
                                style={styles.input}
                                placeholder="Item Name"
                                value={menuForm.name}
                                onChangeText={(text) => setMenuForm({ ...menuForm, name: text })}
                            />
                            <TextInput
                                style={[styles.input, { height: 80 }]}
                                placeholder="Description"
                                value={menuForm.description}
                                onChangeText={(text) => setMenuForm({ ...menuForm, description: text })}
                                multiline
                            />
                            <TextInput
                                style={styles.input}
                                placeholder="Price (ETB)"
                                value={menuForm.price}
                                onChangeText={(text) => setMenuForm({ ...menuForm, price: text })}
                                keyboardType="numeric"
                            />

                            <Text style={styles.label}>Category</Text>
                            <View style={styles.pickerContainer}>
                                <Picker
                                    selectedValue={menuForm.category}
                                    onValueChange={(itemValue) => setMenuForm({ ...menuForm, category: itemValue })}
                                >
                                    <Picker.Item label="Select Category..." value="" />
                                    {categories.map(cat => (
                                        <Picker.Item key={cat._id} label={cat.name} value={cat._id} />
                                    ))}
                                </Picker>
                            </View>

                            <TouchableOpacity
                                style={[styles.saveBtn, submitting && { opacity: 0.7 }]}
                                onPress={handleMenuSubmit}
                                disabled={submitting}
                            >
                                {submitting ? <ActivityIndicator color="#fff" /> : <Text style={styles.saveBtnText}>Save Item</Text>}
                            </TouchableOpacity>
                            <View style={{ height: 20 }} />
                        </ScrollView>
                    </View>
                </View>
            </Modal>

            {/* Category Modal */}
            <Modal visible={showCategoryModal} animationType="slide" transparent>
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>{editingCategory ? 'Edit Category' : 'New Category'}</Text>
                            <TouchableOpacity onPress={() => setShowCategoryModal(false)}>
                                <Ionicons name="close" size={24} color="#333" />
                            </TouchableOpacity>
                        </View>
                        <ScrollView>
                            <TouchableOpacity style={styles.imagePicker} onPress={() => pickImage('category')}>
                                {categoryForm.image ? (
                                    <Image source={{ uri: categoryForm.image.uri }} style={styles.previewImage} />
                                ) : (
                                    <View style={styles.uploadPlaceholder}>
                                        <Ionicons name="image-outline" size={30} color="#666" />
                                        <Text style={{ color: '#666', marginTop: 4 }}>Category Image</Text>
                                    </View>
                                )}
                            </TouchableOpacity>

                            <TextInput
                                style={styles.input}
                                placeholder="Category Name"
                                value={categoryForm.name}
                                onChangeText={(text) => setCategoryForm({ ...categoryForm, name: text })}
                            />
                            <TextInput
                                style={[styles.input, { height: 80 }]}
                                placeholder="Description"
                                value={categoryForm.description}
                                onChangeText={(text) => setCategoryForm({ ...categoryForm, description: text })}
                                multiline
                            />

                            <TouchableOpacity
                                style={[styles.saveBtn, submitting && { opacity: 0.7 }]}
                                onPress={handleCategorySubmit}
                                disabled={submitting}
                            >
                                {submitting ? <ActivityIndicator color="#fff" /> : <Text style={styles.saveBtnText}>Save Category</Text>}
                            </TouchableOpacity>
                        </ScrollView>
                    </View>
                </View>
            </Modal>

        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f5f5f5' },
    tabs: {
        flexDirection: 'row',
        backgroundColor: '#fff',
        padding: 8,
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
    },
    tab: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 8 },
    activeTab: { backgroundColor: '#10b981' },
    tabText: { fontSize: 13, color: '#666', fontWeight: '500' },
    activeTabText: { color: '#fff' },
    scrollView: { flex: 1, padding: 16 },

    // Cards
    itemCard: {
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 12,
        marginBottom: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 2,
    },
    itemRow: { flexDirection: 'row', gap: 12 },
    itemImage: { width: 70, height: 70, borderRadius: 8, backgroundColor: '#eee' },
    itemImagePlaceholder: {
        width: 70,
        height: 70,
        borderRadius: 8,
        backgroundColor: '#f0f0f0',
        justifyContent: 'center',
        alignItems: 'center',
    },
    itemInfo: { flex: 1 },
    headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
    itemName: { fontSize: 15, fontWeight: '600', color: '#333', marginBottom: 2, flex: 1 },
    itemDesc: { fontSize: 13, color: '#666', marginBottom: 6 },
    itemMeta: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
    itemPrice: { fontSize: 14, fontWeight: 'bold', color: '#10b981' },
    catBadge: { fontSize: 10, color: '#666', backgroundColor: '#f0f0f0', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 },
    availBadge: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 },
    availText: { color: '#fff', fontSize: 10, fontWeight: '500' },
    sellerText: { fontSize: 11, color: '#999', marginTop: 4 },

    itemActions: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        gap: 8,
        marginTop: 12,
        borderTopWidth: 1,
        borderTopColor: '#f0f0f0',
        paddingTop: 8,
    },
    actionBtn: { padding: 8, backgroundColor: '#f9fafb', borderRadius: 6 },

    // Categories
    categoryCard: {
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 12,
        marginBottom: 12,
        elevation: 1,
    },
    catRow: { flexDirection: 'row', alignItems: 'center' },
    catImage: { width: 50, height: 50, borderRadius: 8, backgroundColor: '#eee' },
    catImagePlaceholder: { width: 50, height: 50, borderRadius: 8, backgroundColor: '#f0f0f0', justifyContent: 'center', alignItems: 'center' },
    categoryName: { fontSize: 16, fontWeight: '600', color: '#333' },
    categoryDesc: { fontSize: 13, color: '#666' },

    fab: {
        position: 'absolute',
        bottom: 24,
        right: 24,
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: '#10b981',
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
        elevation: 6,
    },

    // Modal
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
    modalContent: {
        backgroundColor: '#fff',
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        padding: 24,
        maxHeight: '85%',
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
    },
    modalTitle: { fontSize: 20, fontWeight: 'bold', color: '#333' },
    input: {
        borderWidth: 1,
        borderColor: '#e5e7eb',
        borderRadius: 12,
        padding: 14,
        marginBottom: 16,
        fontSize: 16,
        backgroundColor: '#F9FAFB',
    },
    label: { fontSize: 14, color: '#374151', marginBottom: 6, fontWeight: '500' },
    pickerContainer: {
        borderWidth: 1,
        borderColor: '#e5e7eb',
        borderRadius: 12,
        marginBottom: 16,
        backgroundColor: '#F9FAFB',
        overflow: 'hidden',
    },
    saveBtn: {
        backgroundColor: '#10b981',
        borderRadius: 12,
        paddingVertical: 16,
        alignItems: 'center',
        marginTop: 8,
    },
    saveBtnText: { color: '#fff', fontSize: 16, fontWeight: '600' },

    // Image Picker
    imagePicker: {
        height: 150,
        backgroundColor: '#f3f4f6',
        borderRadius: 12,
        marginBottom: 20,
        justifyContent: 'center',
        alignItems: 'center',
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: '#e5e7eb',
        borderStyle: 'dashed',
    },
    previewImage: { width: '100%', height: '100%' },
    uploadPlaceholder: { alignItems: 'center' },
});
