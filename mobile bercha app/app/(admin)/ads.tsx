import React, { useState } from 'react';
import {
    View, Text, ScrollView, StyleSheet, TouchableOpacity,
    RefreshControl, Modal, TextInput, Image, Alert,
    FlatList, ActivityIndicator, Dimensions,
} from 'react-native';
import { useAdmin } from '@/contexts/AdminContext';
import { Ionicons } from '@expo/vector-icons';
import { api } from '@/lib/api';
import * as ImagePicker from 'expo-image-picker';

const { width } = Dimensions.get('window');

export default function AdminAdsScreen() {
    const { ads, createAd, updateAd, deleteAd, fetchAllData } = useAdmin();
    const [refreshing, setRefreshing] = useState(false);
    const [showModal, setShowModal] = useState(false);
    const [editingAd, setEditingAd] = useState<string | null>(null);
    const [form, setForm] = useState({ title: '', description: '', images: [] as any[], active: true });
    const [submitting, setSubmitting] = useState(false);

    const onRefresh = async () => { setRefreshing(true); await fetchAllData(); setRefreshing(false); };

    const pickImages = async () => {
        const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, allowsMultipleSelection: true, selectionLimit: 5, quality: 0.7 });
        if (!result.canceled) setForm(p => ({ ...p, images: [...p.images, ...result.assets] }));
    };

    const openAddModal = () => { setEditingAd(null); setForm({ title: '', description: '', images: [], active: true }); setShowModal(true); };

    const openEditModal = (ad: any) => {
        setEditingAd(ad._id);
        setForm({ title: ad.title, description: ad.description || '', images: [], active: ad.active });
        setShowModal(true);
    };

    const handleSubmit = async () => {
        if (!form.title) { Alert.alert('Error', 'Title is required'); return; }
        setSubmitting(true);
        try {
            const formData = new FormData();
            formData.append('title', form.title);
            formData.append('description', form.description);
            formData.append('active', String(form.active));
            form.images.forEach((img, i) => formData.append('images', { uri: img.uri, type: 'image/jpeg', name: `ad-image-${i}.jpg` } as any));
            if (editingAd) await updateAd(editingAd, formData);
            else await createAd(formData);
            setShowModal(false);
        } finally { setSubmitting(false); }
    };

    const handleDelete = (id: string) => Alert.alert('Delete Ad', 'Are you sure?', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => deleteAd(id) },
    ]);

    return (
        <View style={styles.container}>
            <FlatList
                data={ads}
                keyExtractor={item => item._id}
                contentContainerStyle={styles.listContent}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#10B981" />}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <Ionicons name="megaphone-outline" size={64} color="#ccc" />
                        <Text style={styles.emptyText}>No advertisements yet</Text>
                    </View>
                }
                renderItem={({ item }) => (
                    <View style={styles.card}>
                        <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false} style={styles.imageScroll}>
                            {item.images && item.images.length > 0 ? (
                                item.images.map((img: string, index: number) => (
                                    <Image key={index} source={{ uri: api.image(img) }} style={[styles.cardImage, { width: width - 32 }]} />
                                ))
                            ) : (
                                <View style={[styles.cardImage, styles.placeholder, { width: width - 32 }]}>
                                    <Ionicons name="images-outline" size={40} color="#ccc" />
                                    <Text style={styles.placeholderText}>No images</Text>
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
                            {item.description ? <Text style={styles.cardDesc}>{item.description}</Text> : null}
                            <View style={styles.cardActions}>
                                <TouchableOpacity style={styles.actionBtn} onPress={() => openEditModal(item)}>
                                    <Ionicons name="create-outline" size={18} color="#3b82f6" />
                                    <Text style={styles.actionText}>Edit</Text>
                                </TouchableOpacity>
                                <TouchableOpacity style={[styles.actionBtn, { borderColor: '#fee2e2' }]} onPress={() => handleDelete(item._id)}>
                                    <Ionicons name="trash-outline" size={18} color="#ef4444" />
                                    <Text style={[styles.actionText, { color: '#ef4444' }]}>Delete</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    </View>
                )}
            />

            <TouchableOpacity style={styles.fab} onPress={openAddModal}>
                <Ionicons name="add" size={28} color="#fff" />
            </TouchableOpacity>

            <Modal visible={showModal} animationType="slide" transparent>
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>{editingAd ? 'Edit Ad' : 'New Ad'}</Text>
                            <TouchableOpacity onPress={() => setShowModal(false)}><Ionicons name="close" size={24} color="#333" /></TouchableOpacity>
                        </View>
                        <ScrollView>
                            <TextInput style={styles.input} placeholder="Ad Title *" value={form.title} onChangeText={v => setForm(p => ({ ...p, title: v }))} />
                            <TextInput style={[styles.input, { minHeight: 80 }]} placeholder="Description (optional)" value={form.description} onChangeText={v => setForm(p => ({ ...p, description: v }))} multiline textAlignVertical="top" />

                            <TouchableOpacity style={styles.toggleRow} onPress={() => setForm(p => ({ ...p, active: !p.active }))}>
                                <Text style={styles.toggleLabel}>Active Status</Text>
                                <View style={[styles.toggleBadge, { backgroundColor: form.active ? '#10b981' : '#9ca3af' }]}>
                                    <Text style={styles.toggleBadgeText}>{form.active ? 'Active' : 'Inactive'}</Text>
                                </View>
                            </TouchableOpacity>

                            <TouchableOpacity style={styles.imagePickerBtn} onPress={pickImages}>
                                <Ionicons name="images-outline" size={20} color="#3b82f6" />
                                <Text style={styles.imagePickerText}>Add Images ({form.images.length} selected)</Text>
                            </TouchableOpacity>

                            {form.images.length > 0 && (
                                <ScrollView horizontal style={styles.selectedImages}>
                                    {form.images.map((img, i) => (
                                        <View key={i} style={styles.selectedImageWrap}>
                                            <Image source={{ uri: img.uri }} style={styles.selectedImage} />
                                            <TouchableOpacity style={styles.removeImageBtn} onPress={() => setForm(p => ({ ...p, images: p.images.filter((_, idx) => idx !== i) }))}>
                                                <Ionicons name="close-circle" size={20} color="#ef4444" />
                                            </TouchableOpacity>
                                        </View>
                                    ))}
                                </ScrollView>
                            )}

                            <TouchableOpacity style={[styles.submitBtn, submitting && { opacity: 0.7 }]} onPress={handleSubmit} disabled={submitting}>
                                {submitting ? <ActivityIndicator color="#fff" /> : <Text style={styles.submitBtnText}>{editingAd ? 'Update Ad' : 'Create Ad'}</Text>}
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
    listContent: { padding: 16, paddingBottom: 100 },
    emptyContainer: { alignItems: 'center', paddingVertical: 80 },
    emptyText: { fontSize: 16, color: '#999', marginTop: 12 },
    card: { backgroundColor: '#fff', borderRadius: 16, marginBottom: 16, overflow: 'hidden', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 6, elevation: 3 },
    imageScroll: {},
    cardImage: { height: 180, resizeMode: 'cover' },
    placeholder: { height: 180, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f5f5f5', gap: 8 },
    placeholderText: { fontSize: 14, color: '#ccc' },
    cardContent: { padding: 16 },
    cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
    cardTitle: { fontSize: 16, fontWeight: '700', color: '#333', flex: 1 },
    badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12, marginLeft: 8 },
    badgeActive: { backgroundColor: '#d1fae5' },
    badgeInactive: { backgroundColor: '#f3f4f6' },
    badgeText: { fontSize: 12, fontWeight: '600', color: '#333' },
    cardDesc: { fontSize: 14, color: '#666', marginBottom: 12 },
    cardActions: { flexDirection: 'row', gap: 12 },
    actionBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 8, paddingHorizontal: 12, borderRadius: 8, borderWidth: 1, borderColor: '#e5e7eb' },
    actionText: { fontSize: 13, fontWeight: '500', color: '#3b82f6' },
    fab: { position: 'absolute', bottom: 24, right: 24, width: 56, height: 56, borderRadius: 28, backgroundColor: '#10b981', justifyContent: 'center', alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 8, elevation: 6 },
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
    modalContent: { backgroundColor: '#fff', borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20, maxHeight: '90%' },
    modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
    modalTitle: { fontSize: 18, fontWeight: '600', color: '#333' },
    input: { borderWidth: 1, borderColor: '#e5e7eb', borderRadius: 12, padding: 14, marginBottom: 12, fontSize: 16, backgroundColor: '#f9fafb' },
    toggleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12, marginBottom: 12 },
    toggleLabel: { fontSize: 15, color: '#333', fontWeight: '500' },
    toggleBadge: { paddingHorizontal: 16, paddingVertical: 6, borderRadius: 20 },
    toggleBadgeText: { color: '#fff', fontSize: 13, fontWeight: '600' },
    imagePickerBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, borderWidth: 2, borderColor: '#3b82f6', borderStyle: 'dashed', borderRadius: 12, padding: 16, justifyContent: 'center', marginBottom: 12 },
    imagePickerText: { fontSize: 15, color: '#3b82f6', fontWeight: '500' },
    selectedImages: { marginBottom: 12 },
    selectedImageWrap: { marginRight: 8, position: 'relative' },
    selectedImage: { width: 80, height: 80, borderRadius: 8 },
    removeImageBtn: { position: 'absolute', top: -6, right: -6 },
    submitBtn: { backgroundColor: '#10b981', borderRadius: 12, paddingVertical: 16, alignItems: 'center', marginTop: 8 },
    submitBtnText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});
