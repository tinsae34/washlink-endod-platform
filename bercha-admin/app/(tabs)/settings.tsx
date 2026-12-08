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

export default function SettingsScreen() {
    const {
        admin,
        users,
        deliveryDrivers,
        createDeliveryDriver,
        logout,
        fetchAllData
    } = useAdmin();
    const [refreshing, setRefreshing] = useState(false);
    const [showAddDriverModal, setShowAddDriverModal] = useState(false);
    const [newDriver, setNewDriver] = useState({ name: '', phone: '' });

    const onRefresh = async () => {
        setRefreshing(true);
        await fetchAllData();
        setRefreshing(false);
    };

    const handleAddDriver = async () => {
        if (!newDriver.name || !newDriver.phone) {
            Alert.alert('Error', 'Please fill all fields');
            return;
        }

        await createDeliveryDriver(newDriver);
        setShowAddDriverModal(false);
        setNewDriver({ name: '', phone: '' });
    };

    const handleLogout = () => {
        Alert.alert(
            'Logout',
            'Are you sure you want to logout?',
            [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Logout', style: 'destructive', onPress: logout },
            ]
        );
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'available': return '#10b981';
            case 'busy': return '#f59e0b';
            case 'offline': return '#6b7280';
            default: return '#6b7280';
        }
    };

    return (
        <ScrollView
            style={styles.container}
            refreshControl={
                <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#10B981" />
            }
        >
            {/* Admin Info */}
            <View style={styles.section}>
                <View style={styles.adminCard}>
                    <View style={styles.adminIcon}>
                        <Ionicons name="person" size={32} color="#10b981" />
                    </View>
                    <View style={styles.adminInfo}>
                        <Text style={styles.adminName}>{admin?.username || 'Admin'}</Text>
                        <Text style={styles.adminRole}>Administrator</Text>
                    </View>
                </View>
            </View>

            {/* Users List */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Registered Users ({users.length})</Text>
                {users.length === 0 ? (
                    <Text style={styles.emptyText}>No users found</Text>
                ) : (
                    users.map((user) => (
                        <View key={user._id} style={styles.userCard}>
                            <View style={styles.userIcon}>
                                <Ionicons name="person-outline" size={20} color="#666" />
                            </View>
                            <View style={styles.userInfo}>
                                <Text style={styles.userName}>{user.name || 'No Name'}</Text>
                                <Text style={styles.userPhone}>{user.phone}</Text>
                            </View>
                            {user.createdAt && (
                                <Text style={styles.userDate}>
                                    {new Date(user.createdAt).toLocaleDateString()}
                                </Text>
                            )}
                        </View>
                    ))
                )}
            </View>

            {/* Delivery Drivers */}
            <View style={styles.section}>
                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>Delivery Drivers</Text>
                    <TouchableOpacity style={styles.addBtn} onPress={() => setShowAddDriverModal(true)}>
                        <Ionicons name="add" size={20} color="#10b981" />
                        <Text style={styles.addBtnText}>Add</Text>
                    </TouchableOpacity>
                </View>

                {deliveryDrivers.length === 0 ? (
                    <Text style={styles.emptyText}>No drivers yet</Text>
                ) : (
                    deliveryDrivers.map((driver) => (
                        <View key={driver._id} style={styles.driverCard}>
                            <View style={styles.driverIcon}>
                                <Ionicons name="bicycle" size={20} color="#666" />
                            </View>
                            <View style={styles.driverInfo}>
                                <Text style={styles.driverName}>{driver.name}</Text>
                                <Text style={styles.driverPhone}>{driver.phone}</Text>
                            </View>
                            <View style={[styles.statusBadge, { backgroundColor: getStatusColor(driver.status) }]}>
                                <Text style={styles.statusText}>{driver.status}</Text>
                            </View>
                        </View>
                    ))
                )}
            </View>

            {/* Actions */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Actions</Text>

                <TouchableOpacity style={styles.actionItem} onPress={fetchAllData}>
                    <Ionicons name="refresh" size={22} color="#3b82f6" />
                    <Text style={styles.actionText}>Refresh Data</Text>
                    <Ionicons name="chevron-forward" size={20} color="#ccc" />
                </TouchableOpacity>

                <TouchableOpacity style={[styles.actionItem, styles.logoutItem]} onPress={handleLogout}>
                    <Ionicons name="log-out" size={22} color="#ef4444" />
                    <Text style={[styles.actionText, { color: '#ef4444' }]}>Logout</Text>
                    <Ionicons name="chevron-forward" size={20} color="#ccc" />
                </TouchableOpacity>
            </View>

            {/* App Info */}
            <View style={styles.appInfo}>
                <Text style={styles.appName}>Bercha Admin</Text>
                <Text style={styles.appVersion}>Version 1.0.0</Text>
            </View>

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

                        <TextInput
                            style={styles.input}
                            placeholder="Driver Name"
                            value={newDriver.name}
                            onChangeText={(t) => setNewDriver({ ...newDriver, name: t })}
                        />
                        <TextInput
                            style={styles.input}
                            placeholder="Phone Number"
                            value={newDriver.phone}
                            onChangeText={(t) => setNewDriver({ ...newDriver, phone: t })}
                            keyboardType="phone-pad"
                        />

                        <Text style={styles.noteText}>
                            A temporary password will be generated and shown after creation.
                        </Text>

                        <TouchableOpacity style={styles.confirmBtn} onPress={handleAddDriver}>
                            <Text style={styles.confirmBtnText}>Create Driver</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f5f5f5' },
    section: { padding: 16 },
    sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
    sectionTitle: { fontSize: 18, fontWeight: '600', color: '#333' },
    addBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
    addBtnText: { color: '#10b981', fontWeight: '500' },
    adminCard: { backgroundColor: '#fff', borderRadius: 12, padding: 20, flexDirection: 'row', alignItems: 'center' },
    adminIcon: { width: 60, height: 60, borderRadius: 30, backgroundColor: '#10b98120', justifyContent: 'center', alignItems: 'center', marginRight: 16 },
    adminInfo: {},
    adminName: { fontSize: 20, fontWeight: '600', color: '#333' },
    adminRole: { fontSize: 14, color: '#666', marginTop: 2 },
    driverCard: { backgroundColor: '#fff', borderRadius: 12, padding: 16, marginBottom: 8, flexDirection: 'row', alignItems: 'center' },
    driverIcon: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#f0f0f0', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
    driverInfo: { flex: 1 },
    driverName: { fontSize: 15, fontWeight: '500', color: '#333' },
    driverPhone: { fontSize: 13, color: '#666' },
    statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
    statusText: { color: '#fff', fontSize: 11, fontWeight: '500', textTransform: 'capitalize' },
    emptyText: { textAlign: 'center', color: '#999', padding: 20 },
    actionItem: { backgroundColor: '#fff', borderRadius: 12, padding: 16, marginBottom: 8, flexDirection: 'row', alignItems: 'center' },
    logoutItem: { marginTop: 8 },
    actionText: { flex: 1, fontSize: 15, color: '#333', marginLeft: 12 },
    appInfo: { alignItems: 'center', padding: 32 },
    appName: { fontSize: 16, fontWeight: '600', color: '#10b981' },
    appVersion: { fontSize: 12, color: '#999', marginTop: 4 },
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
    modalContent: { backgroundColor: '#fff', borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20 },
    modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
    modalTitle: { fontSize: 18, fontWeight: '600', color: '#333' },
    input: { borderWidth: 1, borderColor: '#ddd', borderRadius: 8, padding: 12, marginBottom: 12, fontSize: 15 },
    noteText: { fontSize: 13, color: '#666', marginBottom: 16 },
    confirmBtn: { backgroundColor: '#10b981', borderRadius: 12, paddingVertical: 14, alignItems: 'center' },
    confirmBtnText: { color: '#fff', fontSize: 16, fontWeight: '600' },

    // User styles
    userCard: { backgroundColor: '#fff', borderRadius: 12, padding: 12, marginBottom: 8, flexDirection: 'row', alignItems: 'center' },
    userIcon: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#f0f0f0', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
    userInfo: { flex: 1 },
    userName: { fontSize: 14, fontWeight: '500', color: '#333' },
    userPhone: { fontSize: 12, color: '#666' },
    userDate: { fontSize: 11, color: '#999' },
});
