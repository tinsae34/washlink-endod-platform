import React from 'react';
import { View, Text, ScrollView, StyleSheet, RefreshControl } from 'react-native';
import { useSeller } from '@/contexts/SellerContext';
import { useAuth } from '@/contexts/AuthContext';
import { Ionicons } from '@expo/vector-icons';

function StatCard({ title, value, icon, color }: { title: string; value: string | number; icon: any; color: string }) {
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

export default function SellerDashboard() {
  const { products, earnings, fetchProducts, fetchEarnings } = useSeller();
  const { user } = useAuth();
  const [refreshing, setRefreshing] = React.useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([fetchProducts(), fetchEarnings()]);
    setRefreshing(false);
  };

  const activeProducts = products.filter(p => p.available).length;

  return (
    <ScrollView style={styles.container} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#10B981" />}>
      <View style={styles.welcomeBanner}>
        <View>
          <Text style={styles.welcomeText}>Welcome back,</Text>
          <Text style={styles.shopName}>{user?.shop?.name || user?.username}</Text>
          {user?.shop?.location?.city && (
            <View style={styles.locationRow}>
              <Ionicons name="location-outline" size={14} color="#10B981" />
              <Text style={styles.locationText}>{user.shop.location.city}</Text>
            </View>
          )}
        </View>
        <View style={styles.roleBadge}>
          <Ionicons name="storefront" size={14} color="#10B981" />
          <Text style={styles.roleText}>Seller</Text>
        </View>
      </View>

      {!earnings?.hasBankAccount && (
        <View style={styles.warningBanner}>
          <Ionicons name="warning-outline" size={20} color="#92400e" />
          <Text style={styles.warningText}>Configure your bank account in Earnings to receive payouts</Text>
        </View>
      )}

      <View style={styles.statsGrid}>
        <StatCard title="Total Products" value={products.length} icon="fast-food" color="#10b981" />
        <StatCard title="Active" value={activeProducts} icon="checkmark-circle" color="#3b82f6" />
        <StatCard title="Total Earnings" value={`${earnings?.totalEarnings || 0} ETB`} icon="cash" color="#f59e0b" />
        <StatCard title="Pending Payout" value={`${earnings?.pendingPayout || 0} ETB`} icon="time" color="#8b5cf6" />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Earnings Overview</Text>
        <View style={styles.earningsCard}>
          <View style={styles.earningRow}>
            <View style={styles.earningItem}>
              <Text style={styles.earningLabel}>Total Earnings</Text>
              <Text style={styles.earningValue}>{earnings?.totalEarnings || 0} ETB</Text>
            </View>
            <View style={styles.earningItem}>
              <Text style={styles.earningLabel}>Paid Out</Text>
              <Text style={[styles.earningValue, { color: '#10b981' }]}>{earnings?.paidOut || 0} ETB</Text>
            </View>
          </View>
          <View style={styles.earningRow}>
            <View style={styles.earningItem}>
              <Text style={styles.earningLabel}>Pending Payout</Text>
              <Text style={[styles.earningValue, { color: '#f59e0b' }]}>{earnings?.pendingPayout || 0} ETB</Text>
            </View>
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Recent Products</Text>
        {products.slice(0, 4).map((product) => (
          <View key={product._id} style={styles.productRow}>
            <View style={[styles.productDot, { backgroundColor: product.available ? '#10b981' : '#ef4444' }]} />
            <Text style={styles.productName} numberOfLines={1}>{product.name}</Text>
            <Text style={styles.productPrice}>{product.price} ETB</Text>
          </View>
        ))}
        {products.length === 0 && <Text style={styles.emptyText}>No products yet. Add your first product!</Text>}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  welcomeBanner: {
    backgroundColor: '#fff', padding: 20,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start',
    borderBottomWidth: 1, borderBottomColor: '#eee',
  },
  welcomeText: { fontSize: 14, color: '#666' },
  shopName: { fontSize: 20, fontWeight: 'bold', color: '#333', marginTop: 2 },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  locationText: { fontSize: 13, color: '#666' },
  roleBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#d1fae5', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 12 },
  roleText: { fontSize: 12, color: '#10B981', fontWeight: '600' },
  warningBanner: { backgroundColor: '#fef3c7', margin: 16, marginBottom: 0, padding: 14, borderRadius: 12, flexDirection: 'row', alignItems: 'center', gap: 10 },
  warningText: { fontSize: 13, color: '#92400e', flex: 1 },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', padding: 16, gap: 12 },
  statCard: { flex: 1, minWidth: '45%', backgroundColor: '#fff', borderRadius: 12, padding: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderLeftWidth: 4, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2 },
  statContent: {},
  statValue: { fontSize: 20, fontWeight: 'bold', color: '#333' },
  statTitle: { fontSize: 12, color: '#666', marginTop: 4 },
  statIcon: { width: 44, height: 44, borderRadius: 22, justifyContent: 'center', alignItems: 'center' },
  section: { padding: 16 },
  sectionTitle: { fontSize: 18, fontWeight: '600', color: '#333', marginBottom: 12 },
  earningsCard: { backgroundColor: '#fff', borderRadius: 12, padding: 16 },
  earningRow: { flexDirection: 'row', gap: 16, marginBottom: 12 },
  earningItem: { flex: 1 },
  earningLabel: { fontSize: 13, color: '#666', marginBottom: 4 },
  earningValue: { fontSize: 18, fontWeight: 'bold', color: '#333' },
  productRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', padding: 14, borderRadius: 10, marginBottom: 8, gap: 10 },
  productDot: { width: 10, height: 10, borderRadius: 5 },
  productName: { flex: 1, fontSize: 14, color: '#333', fontWeight: '500' },
  productPrice: { fontSize: 14, fontWeight: '600', color: '#10b981' },
  emptyText: { textAlign: 'center', color: '#999', padding: 20 },
});
