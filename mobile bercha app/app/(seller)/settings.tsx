import React from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { useSeller } from '@/contexts/SellerContext';
import { useAuth } from '@/contexts/AuthContext';
import { Ionicons } from '@expo/vector-icons';

export default function SellerSettingsScreen() {
    const { user, logout } = useAuth();

    const handleLogout = () => {
        Alert.alert('Logout', 'Are you sure you want to logout?', [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Logout', style: 'destructive', onPress: logout },
        ]);
    };

    return (
        <ScrollView style={styles.container}>
            {/* Profile Card */}
            <View style={styles.profileCard}>
                <View style={styles.avatarCircle}>
                    <Ionicons name="storefront" size={32} color="#10b981" />
                </View>
                <View style={styles.profileInfo}>
                    <Text style={styles.shopName}>{user?.shop?.name || user?.username}</Text>
                    <Text style={styles.username}>@{user?.username}</Text>
                    {user?.shop?.location?.city && (
                        <View style={styles.locationRow}>
                            <Ionicons name="location-outline" size={14} color="#666" />
                            <Text style={styles.locationText}>{user.shop.location.city}</Text>
                        </View>
                    )}
                </View>
                <View style={styles.sellerBadge}>
                    <Text style={styles.sellerBadgeText}>Seller</Text>
                </View>
            </View>

            {/* Shop Info */}
            {user?.shop && (
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Shop Information</Text>
                    <View style={styles.infoCard}>
                        {user.shop.phone && (
                            <View style={styles.infoRow}>
                                <Ionicons name="call-outline" size={18} color="#666" />
                                <Text style={styles.infoLabel}>Phone</Text>
                                <Text style={styles.infoValue}>{user.shop.phone}</Text>
                            </View>
                        )}
                        {user.shop.email && (
                            <View style={styles.infoRow}>
                                <Ionicons name="mail-outline" size={18} color="#666" />
                                <Text style={styles.infoLabel}>Email</Text>
                                <Text style={styles.infoValue}>{user.shop.email}</Text>
                            </View>
                        )}
                        {user.shop.location?.address && (
                            <View style={styles.infoRow}>
                                <Ionicons name="map-outline" size={18} color="#666" />
                                <Text style={styles.infoLabel}>Address</Text>
                                <Text style={styles.infoValue} numberOfLines={2}>{user.shop.location.address}</Text>
                            </View>
                        )}
                        {user.shop.location?.city && (
                            <View style={styles.infoRow}>
                                <Ionicons name="location-outline" size={18} color="#666" />
                                <Text style={styles.infoLabel}>City</Text>
                                <Text style={styles.infoValue}>{user.shop.location.city}</Text>
                            </View>
                        )}
                    </View>
                </View>
            )}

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

            <View style={{ height: 60 }} />
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f5f5f5' },
    profileCard: {
        backgroundColor: '#fff', padding: 20,
        flexDirection: 'row', alignItems: 'center', gap: 14,
        borderBottomWidth: 1, borderBottomColor: '#eee',
    },
    avatarCircle: {
        width: 64, height: 64, borderRadius: 32,
        backgroundColor: '#d1fae5', justifyContent: 'center', alignItems: 'center',
    },
    profileInfo: { flex: 1 },
    shopName: { fontSize: 18, fontWeight: '700', color: '#333' },
    username: { fontSize: 13, color: '#999', marginTop: 2 },
    locationRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
    locationText: { fontSize: 13, color: '#666' },
    sellerBadge: {
        backgroundColor: '#d1fae5', paddingHorizontal: 12, paddingVertical: 6,
        borderRadius: 12, alignSelf: 'flex-start',
    },
    sellerBadgeText: { fontSize: 12, color: '#10b981', fontWeight: '600' },
    section: { padding: 16, paddingBottom: 0 },
    sectionTitle: { fontSize: 16, fontWeight: '600', color: '#333', marginBottom: 10 },
    infoCard: { backgroundColor: '#fff', borderRadius: 12, overflow: 'hidden' },
    infoRow: {
        flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14,
        borderBottomWidth: 1, borderBottomColor: '#f5f5f5',
    },
    infoLabel: { fontSize: 14, color: '#666', width: 70 },
    infoValue: { flex: 1, fontSize: 14, color: '#333', fontWeight: '500', textAlign: 'right' },
    logoutBtn: {
        flexDirection: 'row', alignItems: 'center', gap: 12,
        backgroundColor: '#fff', padding: 18, borderRadius: 12,
        borderWidth: 1, borderColor: '#fee2e2',
    },
    logoutText: { fontSize: 16, color: '#ef4444', fontWeight: '600' },
});
