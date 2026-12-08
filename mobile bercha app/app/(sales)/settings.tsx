import React from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { useAuth } from '@/contexts/AuthContext';
import { Ionicons } from '@expo/vector-icons';

export default function SalesSettingsScreen() {
  const { user, logout } = useAuth();
  const su = user?.salesUser;

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Logout', style: 'destructive', onPress: logout },
    ]);
  };

  const InfoRow = ({ icon, label, value }: { icon: any; label: string; value?: string }) =>
    value ? (
      <View style={styles.infoRow}>
        <Ionicons name={icon} size={18} color="#666" />
        <Text style={styles.infoLabel}>{label}</Text>
        <Text style={styles.infoValue}>{value}</Text>
      </View>
    ) : null;

  return (
    <ScrollView style={styles.container}>
      {/* Profile Card */}
      <View style={styles.profileCard}>
        <View style={styles.avatarCircle}>
          <Ionicons name="people" size={32} color="#10b981" />
        </View>
        <View style={styles.profileInfo}>
          <Text style={styles.fullName}>{su?.fullName || user?.username}</Text>
          <Text style={styles.username}>@{user?.username}</Text>
          <View style={styles.roleBadge}>
            <Text style={styles.roleText}>Sales Representative</Text>
          </View>
        </View>
      </View>

      {/* Performance Stats */}
      <View style={styles.statsRow}>
        <View style={styles.statBox}>
          <Text style={styles.statNum}>{su?.registrationCount ?? 0}</Text>
          <Text style={styles.statLabel}>Registered</Text>
        </View>
        <View style={[styles.statBox, styles.statBoxMid]}>
          <Text style={[styles.statNum, { color: '#10b981' }]}>{su?.approvedCount ?? 0}</Text>
          <Text style={styles.statLabel}>Approved</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={[styles.statNum, { color: '#f59e0b' }]}>{su?.totalEarnings ?? 0}</Text>
          <Text style={styles.statLabel}>ETB Earned</Text>
        </View>
      </View>

      {/* Contact Info */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Contact Information</Text>
        <View style={styles.infoCard}>
          <InfoRow icon="call-outline" label="Phone" value={su?.phone} />
          <InfoRow icon="mail-outline" label="Email" value={su?.email} />
        </View>
      </View>

      {/* Commission Info */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Commission Details</Text>
        <View style={styles.commissionCard}>
          <View style={styles.commissionRow}>
            <Ionicons name="cash-outline" size={20} color="#10b981" />
            <Text style={styles.commissionText}>Earn <Text style={styles.commissionAmount}>{su?.commissionPerSeller ?? 100} ETB</Text> per approved seller</Text>
          </View>
          <Text style={styles.commissionNote}>
            Commission is credited to your balance after admin approves your registration.
          </Text>
        </View>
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
            <Ionicons name="shield-checkmark-outline" size={18} color="#666" />
            <Text style={styles.infoLabel}>Account</Text>
            <Text style={[styles.infoValue, { color: su?.isActive ? '#10b981' : '#ef4444' }]}>
              {su?.isActive ? 'Active' : 'Inactive'}
            </Text>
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
  avatarCircle: { width: 64, height: 64, borderRadius: 32, backgroundColor: '#d1fae5', justifyContent: 'center', alignItems: 'center' },
  profileInfo: { flex: 1 },
  fullName: { fontSize: 18, fontWeight: '700', color: '#333' },
  username: { fontSize: 13, color: '#999', marginTop: 2 },
  roleBadge: { backgroundColor: '#d1fae5', alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10, marginTop: 6 },
  roleText: { fontSize: 12, color: '#065f46', fontWeight: '600' },
  statsRow: { flexDirection: 'row', backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#eee' },
  statBox: { flex: 1, alignItems: 'center', paddingVertical: 16 },
  statBoxMid: { borderLeftWidth: 1, borderRightWidth: 1, borderColor: '#eee' },
  statNum: { fontSize: 22, fontWeight: 'bold', color: '#333' },
  statLabel: { fontSize: 11, color: '#999', marginTop: 3 },
  section: { padding: 16, paddingBottom: 0 },
  sectionTitle: { fontSize: 15, fontWeight: '600', color: '#333', marginBottom: 10 },
  infoCard: { backgroundColor: '#fff', borderRadius: 12, overflow: 'hidden' },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderBottomWidth: 1, borderBottomColor: '#f5f5f5' },
  infoLabel: { fontSize: 14, color: '#666', width: 70 },
  infoValue: { flex: 1, fontSize: 14, color: '#333', fontWeight: '500', textAlign: 'right' },
  commissionCard: { backgroundColor: '#fff', borderRadius: 12, padding: 16 },
  commissionRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 },
  commissionText: { fontSize: 15, color: '#333', flex: 1 },
  commissionAmount: { color: '#10b981', fontWeight: 'bold' },
  commissionNote: { fontSize: 12, color: '#888', lineHeight: 18 },
  logoutBtn: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#fff', padding: 18, borderRadius: 12, borderWidth: 1, borderColor: '#fee2e2' },
  logoutText: { fontSize: 16, color: '#ef4444', fontWeight: '600' },
});
