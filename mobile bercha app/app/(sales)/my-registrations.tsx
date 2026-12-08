import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, RefreshControl, TextInput } from 'react-native';
import { useSales } from '@/contexts/SalesContext';
import { Ionicons } from '@expo/vector-icons';
import { SellerRegistration } from '@/lib/types';

const STATUS_FILTERS = ['all', 'pending', 'approved', 'rejected'] as const;

export default function MyRegistrationsScreen() {
  const { registrations, fetchRegistrations } = useSales();
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  const [search, setSearch] = useState('');

  const onRefresh = async () => { setRefreshing(true); await fetchRegistrations(); setRefreshing(false); };

  const filtered = registrations.filter(r => {
    const matchFilter = filter === 'all' || r.status === filter;
    const matchSearch = r.shopName.toLowerCase().includes(search.toLowerCase()) ||
      r.managerName.toLowerCase().includes(search.toLowerCase());
    return matchFilter && matchSearch;
  });

  const getStatusStyle = (status: SellerRegistration['status']) => {
    if (status === 'approved') return { bg: '#d1fae5', text: '#065f46' };
    if (status === 'rejected') return { bg: '#fee2e2', text: '#b91c1c' };
    return { bg: '#fef3c7', text: '#92400e' };
  };

  const getStatusIcon = (status: SellerRegistration['status']) => {
    if (status === 'approved') return 'checkmark-circle';
    if (status === 'rejected') return 'close-circle';
    return 'time';
  };

  return (
    <View style={styles.container}>
      {/* Search */}
      <View style={styles.searchBar}>
        <Ionicons name="search-outline" size={18} color="#999" />
        <TextInput
          style={styles.searchInput}
          placeholder="Search by shop or manager..."
          value={search}
          onChangeText={setSearch}
          placeholderTextColor="#aaa"
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => setSearch('')}>
            <Ionicons name="close-circle" size={18} color="#999" />
          </TouchableOpacity>
        )}
      </View>

      {/* Filter Tabs */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterRow} contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }}>
        {STATUS_FILTERS.map(f => (
          <TouchableOpacity
            key={f}
            style={[styles.filterChip, filter === f && styles.filterChipActive]}
            onPress={() => setFilter(f)}
          >
            <Text style={[styles.filterText, filter === f && styles.filterTextActive]}>
              {f.charAt(0).toUpperCase() + f.slice(1)}
              {f !== 'all' && ` (${registrations.filter(r => r.status === f).length})`}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <ScrollView
        style={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#10B981" />}
      >
        {filtered.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="people-outline" size={64} color="#ccc" />
            <Text style={styles.emptyText}>No registrations found</Text>
          </View>
        ) : (
          filtered.map((reg) => {
            const statusStyle = getStatusStyle(reg.status);
            return (
              <View key={reg._id} style={styles.card}>
                <View style={styles.cardHeader}>
                  <View style={styles.shopIconCircle}>
                    <Ionicons name="storefront" size={20} color="#10b981" />
                  </View>
                  <View style={styles.cardInfo}>
                    <Text style={styles.shopName}>{reg.shopName}</Text>
                    <Text style={styles.managerName}>{reg.managerName}</Text>
                  </View>
                  <View style={[styles.statusBadge, { backgroundColor: statusStyle.bg }]}>
                    <Ionicons name={getStatusIcon(reg.status) as any} size={13} color={statusStyle.text} />
                    <Text style={[styles.statusText, { color: statusStyle.text }]}>{reg.status}</Text>
                  </View>
                </View>

                <View style={styles.detailsRow}>
                  <View style={styles.detailItem}>
                    <Ionicons name="call-outline" size={14} color="#666" />
                    <Text style={styles.detailText}>{reg.phone}</Text>
                  </View>
                  <View style={styles.detailItem}>
                    <Ionicons name="location-outline" size={14} color="#666" />
                    <Text style={styles.detailText}>{reg.location?.city}</Text>
                  </View>
                </View>

                {reg.status === 'rejected' && reg.rejectionReason && (
                  <View style={styles.rejectionBox}>
                    <Ionicons name="information-circle-outline" size={14} color="#b91c1c" />
                    <Text style={styles.rejectionText}>{reg.rejectionReason}</Text>
                  </View>
                )}

                <Text style={styles.dateText}>{new Date(reg.createdAt).toLocaleDateString()}</Text>
              </View>
            );
          })
        )}
        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  searchBar: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff',
    margin: 16, marginBottom: 8, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10,
    gap: 10, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2, elevation: 2,
  },
  searchInput: { flex: 1, fontSize: 15, color: '#333' },
  filterRow: { marginBottom: 8 },
  filterChip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, backgroundColor: '#fff', borderWidth: 1, borderColor: '#e5e7eb' },
  filterChipActive: { backgroundColor: '#10b981', borderColor: '#10b981' },
  filterText: { fontSize: 13, color: '#666', fontWeight: '500' },
  filterTextActive: { color: '#fff' },
  list: { flex: 1, paddingHorizontal: 16 },
  emptyContainer: { alignItems: 'center', paddingVertical: 80 },
  emptyText: { fontSize: 16, color: '#999', marginTop: 16 },
  card: {
    backgroundColor: '#fff', borderRadius: 14, padding: 16, marginBottom: 12,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2, elevation: 2,
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  shopIconCircle: { width: 44, height: 44, borderRadius: 12, backgroundColor: '#d1fae5', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  cardInfo: { flex: 1 },
  shopName: { fontSize: 16, fontWeight: '700', color: '#333' },
  managerName: { fontSize: 13, color: '#666', marginTop: 2 },
  statusBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 10 },
  statusText: { fontSize: 12, fontWeight: '600', textTransform: 'capitalize' },
  detailsRow: { flexDirection: 'row', gap: 20, marginBottom: 8 },
  detailItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  detailText: { fontSize: 13, color: '#666' },
  rejectionBox: { flexDirection: 'row', alignItems: 'flex-start', gap: 6, backgroundColor: '#fee2e2', padding: 10, borderRadius: 8, marginBottom: 8 },
  rejectionText: { fontSize: 12, color: '#b91c1c', flex: 1 },
  dateText: { fontSize: 11, color: '#bbb', textAlign: 'right' },
});
