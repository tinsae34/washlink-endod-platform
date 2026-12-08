import React from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, RefreshControl } from 'react-native';
import { useAdmin } from '@/contexts/AdminContext';
import { useAuth } from '@/contexts/AuthContext';
import { Ionicons } from '@expo/vector-icons';

function StatCard({ title, value, icon, color }: { title: string; value: number; icon: any; color: string }) {
  return (
    <View style={[styles.statCard, { borderLeftColor: color }]}>
      <View style={styles.statContent}>
        <Text style={styles.statValue}>{value}</Text>
        <Text style={styles.statTitle}>{title}</Text>
      </View>
      <View style={[styles.statIcon, { backgroundColor: color + '20' }]}>
        <Ionicons name={icon} size={24} color={color} />
      </View>
    </View>
  );
}

export default function AdminDashboard() {
  const { users, menuItems, orders, categories, pendingVerificationOrders, pendingPayouts, fetchAllData } = useAdmin();
  const { user } = useAuth();
  const [refreshing, setRefreshing] = React.useState(false);

  const onRefresh = async () => { setRefreshing(true); await fetchAllData(); setRefreshing(false); };

  const recentOrders = orders.slice(0, 5);
  const pendingOrders = orders.filter(o => o.status === 'pending').length;

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return '#f59e0b';
      case 'uploaded': return '#3b82f6';
      case 'confirmed': return '#10b981';
      case 'preparing': return '#8b5cf6';
      case 'delivered': return '#22c55e';
      case 'cancelled': return '#ef4444';
      default: return '#6b7280';
    }
  };

  return (
    <ScrollView style={styles.container} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#10B981" />}>
      <View style={styles.welcomeBanner}>
        <View>
          <Text style={styles.welcomeText}>Welcome back,</Text>
          <Text style={styles.adminName}>{user?.username}</Text>
        </View>
        <View style={styles.roleBadge}>
          <Ionicons name="shield-checkmark" size={14} color="#10B981" />
          <Text style={styles.roleText}>Admin</Text>
        </View>
      </View>

      <View style={styles.statsGrid}>
        <StatCard title="Users" value={users.length} icon="people" color="#3b82f6" />
        <StatCard title="Menu Items" value={menuItems.length} icon="fast-food" color="#10b981" />
        <StatCard title="Orders" value={orders.length} icon="receipt" color="#f59e0b" />
        <StatCard title="Categories" value={categories.length} icon="grid" color="#8b5cf6" />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Quick Stats</Text>
        <View style={styles.quickStats}>
          <View style={styles.quickStat}>
            <Text style={styles.quickStatValue}>{pendingVerificationOrders.length}</Text>
            <Text style={styles.quickStatLabel}>Pending Verification</Text>
          </View>
          <View style={styles.quickStat}>
            <Text style={styles.quickStatValue}>{pendingPayouts.length}</Text>
            <Text style={styles.quickStatLabel}>Pending Payouts</Text>
          </View>
          <View style={styles.quickStat}>
            <Text style={styles.quickStatValue}>{pendingOrders}</Text>
            <Text style={styles.quickStatLabel}>Pending Orders</Text>
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Recent Orders</Text>
        {recentOrders.length === 0 ? (
          <Text style={styles.emptyText}>No orders yet</Text>
        ) : (
          recentOrders.map((order) => (
            <View key={order._id} style={styles.orderCard}>
              <View style={styles.orderHeader}>
                <Text style={styles.orderId}>#{order._id.slice(-6)}</Text>
                <View style={[styles.statusBadge, { backgroundColor: getStatusColor(order.status) }]}>
                  <Text style={styles.statusText}>{order.status}</Text>
                </View>
              </View>
              <Text style={styles.orderCustomer}>{order.user?.name || order.user?.phone}</Text>
              <View style={styles.orderFooter}>
                <Text style={styles.orderItems}>{order.items.length} items</Text>
                <Text style={styles.orderAmount}>{order.totalAmount} ETB</Text>
              </View>
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  welcomeBanner: {
    backgroundColor: '#fff', padding: 20,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    borderBottomWidth: 1, borderBottomColor: '#eee',
  },
  welcomeText: { fontSize: 14, color: '#666' },
  adminName: { fontSize: 20, fontWeight: 'bold', color: '#333', marginTop: 2 },
  roleBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: '#d1fae5', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 12,
  },
  roleText: { fontSize: 12, color: '#10B981', fontWeight: '600' },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', padding: 16, gap: 12 },
  statCard: {
    flex: 1, minWidth: '45%', backgroundColor: '#fff', borderRadius: 12, padding: 16,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    borderLeftWidth: 4, shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05, shadowRadius: 4, elevation: 2,
  },
  statContent: {},
  statValue: { fontSize: 24, fontWeight: 'bold', color: '#333' },
  statTitle: { fontSize: 12, color: '#666', marginTop: 4 },
  statIcon: { width: 44, height: 44, borderRadius: 22, justifyContent: 'center', alignItems: 'center' },
  section: { padding: 16 },
  sectionTitle: { fontSize: 18, fontWeight: '600', color: '#333', marginBottom: 12 },
  quickStats: { flexDirection: 'row', gap: 12 },
  quickStat: { flex: 1, backgroundColor: '#fff', borderRadius: 12, padding: 16, alignItems: 'center' },
  quickStatValue: { fontSize: 24, fontWeight: 'bold', color: '#10b981' },
  quickStatLabel: { fontSize: 11, color: '#666', textAlign: 'center', marginTop: 4 },
  orderCard: { backgroundColor: '#fff', borderRadius: 12, padding: 16, marginBottom: 12 },
  orderHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  orderId: { fontSize: 16, fontWeight: '600', color: '#333' },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  statusText: { color: '#fff', fontSize: 12, fontWeight: '500', textTransform: 'capitalize' },
  orderCustomer: { fontSize: 14, color: '#666', marginBottom: 8 },
  orderFooter: { flexDirection: 'row', justifyContent: 'space-between' },
  orderItems: { fontSize: 13, color: '#999' },
  orderAmount: { fontSize: 14, fontWeight: '600', color: '#10b981' },
  emptyText: { textAlign: 'center', color: '#999', padding: 20 },
});
