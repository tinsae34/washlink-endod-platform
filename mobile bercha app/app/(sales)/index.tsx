import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, RefreshControl } from 'react-native';
import { useSales } from '@/contexts/SalesContext';
import { useAuth } from '@/contexts/AuthContext';
import { Ionicons } from '@expo/vector-icons';

export default function SalesDashboardScreen() {
  const { dashboard, registrations, fetchAllData } = useSales();
  const { user } = useAuth();
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = async () => { setRefreshing(true); await fetchAllData(); setRefreshing(false); };

  const StatCard = ({ icon, label, value, color }: { icon: any; label: string; value: number | string; color: string }) => (
    <View style={[styles.statCard, { borderLeftColor: color }]}>
      <View style={[styles.statIcon, { backgroundColor: color + '20' }]}>
        <Ionicons name={icon} size={22} color={color} />
      </View>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );

  return (
    <ScrollView style={styles.container} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#10B981" />}>
      {/* Welcome Banner */}
      <View style={styles.banner}>
        <View>
          <Text style={styles.welcomeText}>Welcome back,</Text>
          <Text style={styles.nameText}>{user?.salesUser?.fullName || user?.username}</Text>
        </View>
        <View style={styles.badgeCircle}>
          <Ionicons name="people" size={28} color="#fff" />
        </View>
      </View>

      {/* Stats Grid */}
      <View style={styles.statsGrid}>
        <StatCard icon="people-circle" label="Total Registered" value={dashboard?.totalRegistrations ?? 0} color="#10b981" />
        <StatCard icon="time-outline" label="Pending Approval" value={dashboard?.pendingRegistrations ?? 0} color="#f59e0b" />
        <StatCard icon="checkmark-circle" label="Approved Sellers" value={dashboard?.approvedRegistrations ?? 0} color="#3b82f6" />
        <StatCard icon="close-circle" label="Rejected" value={dashboard?.rejectedRegistrations ?? 0} color="#ef4444" />
      </View>

      {/* Earnings Summary */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Earnings Summary</Text>
        <View style={styles.earningsCard}>
          <View style={styles.earningsRow}>
            <Text style={styles.earningsLabel}>Total Earnings</Text>
            <Text style={[styles.earningsValue, { color: '#10b981' }]}>{dashboard?.totalEarnings ?? 0} ETB</Text>
          </View>
          <View style={[styles.earningsRow, styles.earningsDivider]}>
            <Text style={styles.earningsLabel}>Pending Withdrawal</Text>
            <Text style={[styles.earningsValue, { color: '#f59e0b' }]}>{dashboard?.pendingWithdrawal ?? 0} ETB</Text>
          </View>
          <View style={styles.earningsRow}>
            <Text style={styles.earningsLabel}>Total Paid Out</Text>
            <Text style={[styles.earningsValue, { color: '#3b82f6' }]}>{dashboard?.paidOut ?? 0} ETB</Text>
          </View>
        </View>
      </View>

      {/* Recent Registrations */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Recent Registrations</Text>
        {registrations.length === 0 ? (
          <View style={styles.emptyCard}>
            <Ionicons name="person-add-outline" size={40} color="#ccc" />
            <Text style={styles.emptyText}>No registrations yet</Text>
            <Text style={styles.emptySubText}>Start registering sellers to earn commissions</Text>
          </View>
        ) : (
          registrations.slice(0, 5).map((reg) => (
            <View key={reg._id} style={styles.regCard}>
              <View style={styles.regLeft}>
                <Text style={styles.regShopName}>{reg.shopName}</Text>
                <Text style={styles.regManager}>{reg.managerName} · {reg.location?.city}</Text>
              </View>
              <View style={[styles.statusBadge, {
                backgroundColor:
                  reg.status === 'approved' ? '#d1fae5' :
                  reg.status === 'rejected' ? '#fee2e2' : '#fef3c7'
              }]}>
                <Text style={[styles.statusText, {
                  color: reg.status === 'approved' ? '#065f46' : reg.status === 'rejected' ? '#b91c1c' : '#92400e'
                }]}>{reg.status}</Text>
              </View>
            </View>
          ))
        )}
      </View>
      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  banner: {
    backgroundColor: '#10b981', padding: 24, flexDirection: 'row',
    justifyContent: 'space-between', alignItems: 'center',
  },
  welcomeText: { color: 'rgba(255,255,255,0.8)', fontSize: 14 },
  nameText: { color: '#fff', fontSize: 22, fontWeight: 'bold', marginTop: 4 },
  badgeCircle: { width: 56, height: 56, borderRadius: 28, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center' },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', padding: 12, gap: 10 },
  statCard: {
    width: '47%', backgroundColor: '#fff', borderRadius: 12, padding: 14, borderLeftWidth: 4,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2, elevation: 2,
  },
  statIcon: { width: 38, height: 38, borderRadius: 10, justifyContent: 'center', alignItems: 'center', marginBottom: 10 },
  statValue: { fontSize: 24, fontWeight: 'bold', color: '#333' },
  statLabel: { fontSize: 12, color: '#999', marginTop: 4 },
  section: { paddingHorizontal: 16, paddingBottom: 16 },
  sectionTitle: { fontSize: 17, fontWeight: '600', color: '#333', marginBottom: 12 },
  earningsCard: { backgroundColor: '#fff', borderRadius: 12, overflow: 'hidden' },
  earningsRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16 },
  earningsDivider: { borderTopWidth: 1, borderBottomWidth: 1, borderColor: '#f0f0f0' },
  earningsLabel: { fontSize: 14, color: '#666' },
  earningsValue: { fontSize: 16, fontWeight: '700' },
  emptyCard: { backgroundColor: '#fff', borderRadius: 12, padding: 32, alignItems: 'center', gap: 8 },
  emptyText: { fontSize: 15, fontWeight: '600', color: '#666' },
  emptySubText: { fontSize: 13, color: '#999', textAlign: 'center' },
  regCard: {
    backgroundColor: '#fff', borderRadius: 12, padding: 14, marginBottom: 10,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2, elevation: 2,
  },
  regLeft: { flex: 1 },
  regShopName: { fontSize: 15, fontWeight: '600', color: '#333' },
  regManager: { fontSize: 13, color: '#666', marginTop: 3 },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 10 },
  statusText: { fontSize: 12, fontWeight: '600', textTransform: 'capitalize' },
});
