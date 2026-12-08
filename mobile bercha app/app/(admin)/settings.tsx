import React, { useState } from 'react';
import {
    View, Text, ScrollView, StyleSheet, TouchableOpacity,
    Modal, TextInput, Alert,
} from 'react-native';
import { useAdmin } from '@/contexts/AdminContext';
import { useAuth } from '@/contexts/AuthContext';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';

const NAV_SECTIONS = {
    quickAccess: [
        { title: 'Dashboard', subtitle: 'Overview & analytics', icon: 'grid-outline' as const, color: '#10b981', bg: '#d1fae5', route: '/(admin)' },
        { title: 'Orders', subtitle: 'Manage all orders', icon: 'receipt-outline' as const, color: '#3b82f6', bg: '#dbeafe', route: '/(admin)/orders' },
        { title: 'Menu', subtitle: 'Food items & categories', icon: 'fast-food-outline' as const, color: '#f59e0b', bg: '#fef3c7', route: '/(admin)/menu' },
    ],
    manage: [
        { title: 'Sellers', subtitle: 'Manage registered shops', icon: 'storefront-outline' as const, color: '#8b5cf6', bg: '#ede9fe', route: '/(admin)/sellers' },
        { title: 'Advertisements', subtitle: 'Manage banner ads', icon: 'megaphone-outline' as const, color: '#ec4899', bg: '#fce7f3', route: '/(admin)/ads' },
    ],
    sales: [
        { title: 'Sales Hub', subtitle: 'Sales users & performance', icon: 'people-circle-outline' as const, color: '#10b981', bg: '#d1fae5', route: '/(admin)/sales-management' },
        { title: 'Registration Approvals', subtitle: 'Review seller registrations', icon: 'clipboard-outline' as const, color: '#f59e0b', bg: '#fef3c7', route: '/(admin)/registration-approval' },
        { title: 'Withdrawal & Payments', subtitle: 'Process withdrawals', icon: 'cash-outline' as const, color: '#3b82f6', bg: '#dbeafe', route: '/(admin)/withdrawal-approval' },
    ],
};

export default function AdminSettingsScreen() {
    const { deliveryDrivers, addDeliveryDriver, deleteDeliveryDriver } = useAdmin();
    const { user, logout } = useAuth();
    const [showAddDriverModal, setShowAddDriverModal] = useState(false);
    const [driverForm, setDriverForm] = useState({ name: '', phone: '', username: '', password: '' });

    const handleAddDriver = async () => {
        if (!driverForm.name || !driverForm.phone || !driverForm.username || !driverForm.password) {
            Alert.alert('Error', 'All fields are required');
            return;
        }
        await addDeliveryDriver(driverForm);
        setShowAddDriverModal(false);
        setDriverForm({ name: '', phone: '', username: '', password: '' });
    };

    const handleDeleteDriver = (id: string) => {
        Alert.alert('Delete Driver', 'Are you sure?', [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Delete', style: 'destructive', onPress: () => deleteDeliveryDriver(id) },
        ]);
    };

    const handleLogout = () => {
        Alert.alert('Logout', 'Are you sure?', [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Logout', style: 'destructive', onPress: logout },
        ]);
    };

    return (
        <ScrollView style={styles.container}>
            {/* Account Info */}
            <View style={styles.accountCard}>
                <View style={styles.avatarCircle}>
                    <Ionicons name="shield-checkmark" size={32} color="#10b981" />
                </View>
                <View style={{ flex: 1 }}>
                    <Text style={styles.accountName}>{user?.username}</Text>
                    <View style={styles.adminBadge}>
                        <Text style={styles.adminBadgeText}>Administrator</Text>
                    </View>
                </View>
            </View>

            {/* Quick Access */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Quick Access</Text>
                {NAV_SECTIONS.quickAccess.map((link) => (
                    <TouchableOpacity
                        key={link.route}
                        style={styles.navCard}
                        onPress={() => router.push(link.route as any)}
                        activeOpacity={0.7}
                    >
                        <View style={[styles.navIcon, { backgroundColor: link.bg }]}>
                            <Ionicons name={link.icon} size={22} color={link.color} />
                        </View>
                        <View style={styles.navContent}>
                            <Text style={styles.navTitle}>{link.title}</Text>
                            <Text style={styles.navSub}>{link.subtitle}</Text>
                        </View>
                        <Ionicons name="chevron-forward" size={18} color="#ccc" />
                    </TouchableOpacity>
                ))}
            </View>

            {/* Manage */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Manage</Text>
                {NAV_SECTIONS.manage.map((link) => (
                    <TouchableOpacity
                        key={link.route}
                        style={styles.navCard}
                        onPress={() => router.push(link.route as any)}
                        activeOpacity={0.7}
                    >
                        <View style={[styles.navIcon, { backgroundColor: link.bg }]}>
                            <Ionicons name={link.icon} size={22} color={link.color} />
                        </View>
                        <View style={styles.navContent}>
                            <Text style={styles.navTitle}>{link.title}</Text>
                            <Text style={styles.navSub}>{link.subtitle}</Text>
                        </View>
                        <Ionicons name="chevron-forward" size={18} color="#ccc" />
                    </TouchableOpacity>
                ))}
            </View>

            {/* Sales */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Sales</Text>
                {NAV_SECTIONS.sales.map((link) => (
                    <TouchableOpacity
                        key={link.route}
                        style={styles.navCard}
                        onPress={() => router.push(link.route as any)}
                        activeOpacity={0.7}
                    >
                        <View style={[styles.navIcon, { backgroundColor: link.bg }]}>
                            <Ionicons name={link.icon} size={22} color={link.color} />
                        </View>
                        <View style={styles.navContent}>
                            <Text style={styles.navTitle}>{link.title}</Text>
                            <Text style={styles.navSub}>{link.subtitle}</Text>
                        </View>
                        <Ionicons name="chevron-forward" size={18} color="#ccc" />
                    </TouchableOpacity>
                ))}
            </View>

            {/* Delivery Drivers */}
            <View style={styles.section}>
                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>Delivery Drivers</Text>
                    <TouchableOpacity style={styles.addBtn} onPress={() => setShowAddDriverModal(true)}>
                        <Ionicons name="add" size={18} color="#fff" />
                        <Text style={styles.addBtnText}>Add</Text>
                    </TouchableOpacity>
                </View>

                {deliveryDrivers.length === 0 ? (
                    <View style={styles.emptyContainer}>
                        <Ionicons name="bicycle-outline" size={48} color="#ccc" />
                        <Text style={styles.emptyText}>No drivers added yet</Text>
                    </View>
                ) : (
                    deliveryDrivers.map((driver: any) => (
                        <View key={driver._id} style={styles.driverCard}>
                            <View style={styles.driverIcon}>
                                <Ionicons name="bicycle" size={20} color="#3b82f6" />
                            </View>
                            <View style={{ flex: 1 }}>
                                <Text style={styles.driverName}>{driver.name}</Text>
                                <Text style={styles.driverPhone}>{driver.phone}</Text>
                                <Text style={styles.driverUsername}>@{driver.username}</Text>
                            </View>
                            <TouchableOpacity style={styles.deleteBtn} onPress={() => handleDeleteDriver(driver._id)}>
                                <Ionicons name="trash-outline" size={20} color="#ef4444" />
                            </TouchableOpacity>
                        </View>
                    ))
                )}
            </View>

            {/* App Info */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>App</Text>
                <View style={styles.infoCard}>
                    <View style={styles.infoRow}>
                        <Ionicons name="information-circle-outline" size={18} color="#666" />
                        <Text style={styles.infoLabel}>Version</Text>
                        <Text style={styles.infoValue}>1.0.0</Text>
                    </View>
                    <View style={styles.infoRow}>
                        <Ionicons name="server-outline" size={18} color="#666" />
                        <Text style={styles.infoLabel}>API</Text>
                        <Text style={styles.infoValue}>api.bercha.msaqa.com</Text>
                    </View>
                </View>
            </View>

            {/* Logout */}
            <View style={styles.section}>
                <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
                    <Ionicons name="log-out-outline" size={20} color="#ef4444" />
                    <Text style={styles.logoutText}>Logout</Text>
                </TouchableOpacity>
            </View>

            <View style={{ height: 40 }} />

            {/* Add Driver Modal */}
            <Modal visible={showAddDriverModal} animationType="slide" transparent>
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Add Delivery Driver</Text>
                            <TouchableOpacity onPress={() => setShowAddDriverModal(false)}>
                                <Ionicons name="close" size={24} color="#333" />
                            </TouchableOpacity>
                        </View>
                        <TextInput style={styles.input} placeholder="Full Name *" placeholderTextColor="#aaa" value={driverForm.name} onChangeText={v => setDriverForm(p => ({ ...p, name: v }))} />
                        <TextInput style={styles.input} placeholder="Phone *" placeholderTextColor="#aaa" value={driverForm.phone} onChangeText={v => setDriverForm(p => ({ ...p, phone: v }))} keyboardType="phone-pad" />
                        <TextInput style={styles.input} placeholder="Username *" placeholderTextColor="#aaa" value={driverForm.username} onChangeText={v => setDriverForm(p => ({ ...p, username: v }))} autoCapitalize="none" />
                        <TextInput style={styles.input} placeholder="Password *" placeholderTextColor="#aaa" value={driverForm.password} onChangeText={v => setDriverForm(p => ({ ...p, password: v }))} secureTextEntry />
                        <TouchableOpacity style={styles.submitBtn} onPress={handleAddDriver}>
                            <Text style={styles.submitBtnText}>Add Driver</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f5f5f5' },
    accountCard: { backgroundColor: '#fff', padding: 20, flexDirection: 'row', alignItems: 'center', gap: 16, borderBottomWidth: 1, borderBottomColor: '#eee' },
    avatarCircle: { width: 60, height: 60, borderRadius: 30, backgroundColor: '#d1fae5', justifyContent: 'center', alignItems: 'center' },
    accountName: { fontSize: 18, fontWeight: '700', color: '#333', marginBottom: 4 },
    adminBadge: { backgroundColor: '#d1fae5', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12, alignSelf: 'flex-start' },
    adminBadgeText: { fontSize: 12, color: '#10b981', fontWeight: '600' },
    section: { padding: 16, paddingBottom: 0 },
    sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
    sectionTitle: { fontSize: 16, fontWeight: '700', color: '#333', marginBottom: 12 },
    // Nav links
    navCard: {
        flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 14, padding: 14,
        marginBottom: 10, gap: 12,
        shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 3, elevation: 2,
    },
    navIcon: { width: 44, height: 44, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
    navContent: { flex: 1 },
    navTitle: { fontSize: 15, fontWeight: '600', color: '#333' },
    navSub: { fontSize: 12, color: '#888', marginTop: 2 },
    // Drivers
    addBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#10b981', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10 },
    addBtnText: { color: '#fff', fontSize: 13, fontWeight: '600' },
    emptyContainer: { alignItems: 'center', paddingVertical: 32 },
    emptyText: { fontSize: 15, color: '#999', marginTop: 12 },
    driverCard: {
        backgroundColor: '#fff', borderRadius: 12, padding: 14, marginBottom: 10, flexDirection: 'row', alignItems: 'center', gap: 12,
        shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 2, elevation: 1,
    },
    driverIcon: { width: 40, height: 40, borderRadius: 12, backgroundColor: '#eff6ff', justifyContent: 'center', alignItems: 'center' },
    driverName: { fontSize: 15, fontWeight: '600', color: '#333' },
    driverPhone: { fontSize: 13, color: '#666', marginTop: 2 },
    driverUsername: { fontSize: 12, color: '#999', marginTop: 2 },
    deleteBtn: { width: 36, height: 36, justifyContent: 'center', alignItems: 'center', borderRadius: 10, backgroundColor: '#fee2e2' },
    // App info
    infoCard: { backgroundColor: '#fff', borderRadius: 12, overflow: 'hidden' },
    infoRow: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderBottomWidth: 1, borderBottomColor: '#f5f5f5' },
    infoLabel: { fontSize: 14, color: '#666', width: 60 },
    infoValue: { flex: 1, fontSize: 14, color: '#333', fontWeight: '500', textAlign: 'right' },
    // Logout
    logoutBtn: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#fff', padding: 18, borderRadius: 12, borderWidth: 1, borderColor: '#fee2e2', marginTop: 8 },
    logoutText: { fontSize: 16, color: '#ef4444', fontWeight: '600' },
    // Modal
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
    modalContent: { backgroundColor: '#fff', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24 },
    modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
    modalTitle: { fontSize: 20, fontWeight: 'bold', color: '#333' },
    input: { borderWidth: 1, borderColor: '#e5e7eb', borderRadius: 12, padding: 14, marginBottom: 12, fontSize: 15, backgroundColor: '#fafafa', color: '#333' },
    submitBtn: { backgroundColor: '#10b981', borderRadius: 12, paddingVertical: 16, alignItems: 'center', marginTop: 4 },
    submitBtnText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});
