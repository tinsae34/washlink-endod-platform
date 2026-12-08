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
    FlatList,
    ActivityIndicator,
    Dimensions
} from 'react-native';
import { useAdmin } from '@/contexts/AdminContext';
import { Ionicons } from '@expo/vector-icons';
import { api } from '@/lib/api';
import * as ImagePicker from 'expo-image-picker';

const { width } = Dimensions.get('window');

interface AdForm {
    title: string;
    description: string;
    images: any[]; // Local assets
    active: boolean;
}

export default function AdsScreen() {
    const { ads, createAd, updateAd, deleteAd, fetchAllData } = useAdmin();
    const [refreshing, setRefreshing] = useState(false);
    const [showModal, setShowModal] = useState(false);
    const [editingAd, setEditingAd] = useState<string | null>(null);
    const [form, setForm] = useState<AdForm>({
        title: '',
        description: '',
        images: [],
        active: true,
    });
    const [submitting, setSubmitting] = useState(false);

    const onRefresh = async () => {
        setRefreshing(true);
        await fetchAllData();
        setRefreshing(false);
    };

    const pickImages = async () => {
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsMultipleSelection: true,
            selectionLimit: 5,
            quality: 0.7,
        });

        if (!result.canceled) {
            setForm(prev => ({ ...prev, images: [...prev.images, ...result.assets] }));
        }
    };

    const removeImage = (index: number) => {
        setForm(prev => ({
            ...prev,
            images: prev.images.filter((_, i) => i !== index)
        }));
    };

    const openAddModal = () => {
        setEditingAd(null);
        setForm({ title: '', description: '', images: [], active: true });
        setShowModal(true);
    };

    const openEditModal = (ad: any) => {
        setEditingAd(ad._id);
        setForm({
            title: ad.title,
            description: ad.description || '',
            images: [], // We don't preload remote images into the "to upload" array
            active: ad.active,
        });
        // Note: Editing existing images is complex; we'll focus on adding new ones or replacing
        // For full edit, we'd need to track which existing images to keep/delete.
        // Current implementation: Uploading new images adds them.
        setShowModal(true);
    };

    const handleSubmit = async () => {
        if (!form.title) {
            Alert.alert('Error', 'Title is required');
            return;
        }

        setSubmitting(true);
        try {
            const formData = new FormData();
            formData.append('title', form.title);
            formData.append('description', form.description);
            formData.append('active', String(form.active));

            if (form.images.length > 0) {
                form.images.forEach((img, index) => {
                    formData.append('images', {
                        uri: img.uri,
                        type: 'image/jpeg',
                        name: `ad-image-${index}.jpg`,
                    } as any);
                });
            }

            if (editingAd) {
                await updateAd(editingAd, formData);
            } else {
                await createAd(formData);
            }
            setShowModal(false);
        } catch (error) {
            console.error(error);
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = (id: string) => {
        Alert.alert('Delete Ad', 'Are you sure?', [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Delete', style: 'destructive', onPress: () => deleteAd(id) }
        ]);
    };

    const renderAdItem = ({ item }: { item: any }) => (
        <View style={styles.card}>
            {/* Image Carousel (Simplified) */}
            <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false} style={styles.imageScroll}>
                {item.images && item.images.length > 0 ? (
                    item.images.map((img: string, index: number) => (
                        <Image key={index} source={{ uri: api.image(img) }} style={styles.cardImage} />
                    ))
                ) : (
                    <View style={[styles.cardImage, styles.placeholder]}>
                        <Ionicons name="images-outline" size={40} color="#ccc" />
                    </View>
                )}
            </ScrollView>

            <View style={styles.cardContent}>
                <View style={styles.cardHeader}>
                    <Text style={styles.cardTitle}>{item.title}</Text>
                    <View style={[styles.badge, item.active ? styles.badgeActive : styles.badgeInactive]}>
                        <Text style={styles.badgeText}>{item.active ? 'Active' : 'Inactive'}</Text>
                    </View>
                </View>
                <Text style={styles.cardDesc}>{item.description}</Text>

                <View style={styles.cardActions}>
                    <TouchableOpacity style={styles.actionBtn} onPress={() => openEditModal(item)}>
                        <Ionicons name="create-outline" size={20} color="#3b82f6" />
                        <Text style={styles.actionText}>Edit</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.actionBtn, styles.deleteBtn]} onPress={() => handleDelete(item._id)}>
                        <Ionicons name="trash-outline" size={20} color="#ef4444" />
                        <Text style={[styles.actionText, { color: '#ef4444' }]}>Delete</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );

    return (
        <View style={styles.container}>
            <FlatList
                data={ads}
                renderItem={renderAdItem}
                keyExtractor={item => item._id}
                contentContainerStyle={styles.listContent}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#10B981" />
                }
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <Text style={styles.emptyText}>No advertisements yet</Text>
                    </View>
                }
            />

            <TouchableOpacity style={styles.fab} onPress={openAddModal}>
                <Ionicons name="add" size={24} color="#fff" />
            </TouchableOpacity>

            <Modal visible={showModal} animationType="slide" transparent>
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>{editingAd ? 'Edit Ad' : 'New Ad'}</Text>
                            <TouchableOpacity onPress={() => setShowModal(false)}>
                                <Ionicons name="close" size={24} color="#333" />
                            </TouchableOpacity>
                        </View>

                        <ScrollView>
                            <Text style={styles.label}>Title</Text>
                            <TextInput
                                style={styles.input}
                                value={form.title}
                                onChangeText={text => setForm({ ...form, title: text })}
                                placeholder="Ad Title"
                            />

                            <Text style={styles.label}>Description</Text>
                            <TextInput
                                style={[styles.input, { height: 80 }]}
                                value={form.description}
                                onChangeText={text => setForm({ ...form, description: text })}
                                placeholder="Details..."
                                multiline
                            />

                            <Text style={styles.label}>Images</Text>
                            <ScrollView horizontal style={styles.previewScroll}>
                                <TouchableOpacity style={styles.addImageBtn} onPress={pickImages}>
                                    <Ionicons name="add" size={30} color="#666" />
                                </TouchableOpacity>
                                {form.images.map((img, index) => (
                                    <View key={index} style={styles.previewContainer}>
                                        <Image source={{ uri: img.uri }} style={styles.previewThumb} />
                                        <TouchableOpacity
                                            style={styles.removeImageBtn}
                                            onPress={() => removeImage(index)}
                                        >
                                            <Ionicons name="close-circle" size={20} color="#ef4444" />
                                        </TouchableOpacity>
                                    </View>
                                ))}
                            </ScrollView>

                            <View style={styles.switchContainer}>
                                <Text style={styles.label}>Active</Text>
                                <TouchableOpacity
                                    onPress={() => setForm({ ...form, active: !form.active })}
                                    style={[styles.toggle, form.active ? styles.toggleActive : styles.toggleInactive]}
                                >
                                    <View style={[styles.toggleKnob, form.active ? styles.knobActive : styles.knobInactive]} />
                                </TouchableOpacity>
                            </View>

                            <TouchableOpacity
                                style={[styles.saveBtn, submitting && { opacity: 0.7 }]}
                                onPress={handleSubmit}
                                disabled={submitting}
                            >
                                {submitting ? <ActivityIndicator color="#fff" /> : <Text style={styles.saveBtnText}>Save Ad</Text>}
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
    listContent: { padding: 16 },
    card: {
        backgroundColor: '#fff',
        borderRadius: 12,
        marginBottom: 16,
        overflow: 'hidden',
        elevation: 2,
    },
    imageScroll: { height: 200, width: '100%' },
    cardImage: { width: width - 32, height: 200, resizeMode: 'cover' },
    placeholder: { backgroundColor: '#eee', justifyContent: 'center', alignItems: 'center' },
    cardContent: { padding: 16 },
    cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
    cardTitle: { fontSize: 18, fontWeight: 'bold', color: '#333' },
    badge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12 },
    badgeActive: { backgroundColor: '#dcfce7' },
    badgeInactive: { backgroundColor: '#fee2e2' },
    badgeText: { fontSize: 12, fontWeight: '600', color: '#333' },
    cardDesc: { fontSize: 14, color: '#666', marginBottom: 16 },
    cardActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 12 },
    actionBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, padding: 8, backgroundColor: '#f3f4f6', borderRadius: 8 },
    deleteBtn: { backgroundColor: '#fee2e2' },
    actionText: { fontSize: 14, fontWeight: '500', color: '#333' },

    emptyContainer: { padding: 40, alignItems: 'center' },
    emptyText: { color: '#999', fontSize: 16 },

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
        elevation: 6,
    },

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

    previewScroll: { flexDirection: 'row', marginBottom: 20 },
    addImageBtn: {
        width: 80,
        height: 80,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#ddd',
        borderStyle: 'dashed',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 10,
    },
    previewContainer: { marginRight: 10, position: 'relative' },
    previewThumb: { width: 80, height: 80, borderRadius: 8 },
    removeImageBtn: {
        position: 'absolute',
        top: -8,
        right: -8,
        backgroundColor: '#fff',
        borderRadius: 12,
    },

    switchContainer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
    toggle: { width: 50, height: 28, borderRadius: 14, padding: 2 },
    toggleActive: { backgroundColor: '#10b981' },
    toggleInactive: { backgroundColor: '#e5e7eb' },
    toggleKnob: { width: 24, height: 24, borderRadius: 12, backgroundColor: '#fff' },
    knobActive: { transform: [{ translateX: 22 }] },
    knobInactive: { transform: [{ translateX: 0 }] },

    saveBtn: {
        backgroundColor: '#10b981',
        borderRadius: 12,
        paddingVertical: 16,
        alignItems: 'center',
    },
    saveBtnText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});
