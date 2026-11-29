import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  Alert,
  ActivityIndicator,
  LayoutAnimation,
  UIManager,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import {
  Package,
  MapPin,
  Clock,
  DollarSign,
  ChevronDown,
  ChevronUp,
  CircleCheck as CheckCircle,
  XCircle,
  Truck,
} from 'lucide-react-native';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { apiService } from '../../services/api';
import { useTranslation } from '../../context/LanguageContext';
import LanguageSelector from '../../components/LanguageSelector';

// Enable LayoutAnimation for Android
if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

// --- TYPE DEFINITIONS ---
interface Order {
  id: string;
  user_id: string;
  driver_id: string | null;
  provider_id: string;
  status: string;
  total_amount: number;
  pickup_address: string;
  delivery_address: string;
  notes: string | null;
  payment_method: string | null;
  cash_on_delivery: boolean;
  created_at: string;
  items: Array<{
    id: number;
    product_id: string;
    quantity: number;
    price: number;
    service_type: string;
  }>;
}

type OrderStatus = 'active' | 'completed' | 'cancelled';
const TABS: OrderStatus[] = ['active', 'completed', 'cancelled'];

// --- HELPER FUNCTIONS ---
const getStatusProps = (status: string) => {
  switch (status.toLowerCase()) {
    case 'assigned':
      return { color: '#F59E0B', icon: <Package size={14} color="#FFF" />, label: 'Assigned' };
    case 'ready_for_pickup':
      return { color: '#8B5CF6', icon: <Package size={14} color="#FFF" />, label: 'Ready for Pickup' };
    case 'out_for_delivery':
      return { color: '#3B82F6', icon: <Truck size={14} color="#FFF" />, label: 'Out for Delivery' };
    case 'delivered':
      return { color: '#10B981', icon: <CheckCircle size={14} color="#FFF" />, label: 'Delivered' };
    case 'completed':
      return { color: '#059669', icon: <CheckCircle size={14} color="#FFF" />, label: 'Completed' };
    case 'cancelled':
      return { color: '#EF4444', icon: <XCircle size={14} color="#FFF" />, label: 'Cancelled' };
    default:
      return { color: '#6B7280', icon: <Package size={14} color="#FFF" />, label: 'Pending' };
  }
};

const getNextStatusAction = (currentStatus: string) => {
  switch (currentStatus.toLowerCase()) {
    case 'assigned':
    case 'ready_for_pickup':
      return { nextStatus: 'OUT_FOR_DELIVERY', label: 'Mark as Picked Up' };
    case 'out_for_delivery':
      return { nextStatus: 'DELIVERED', label: 'Mark as Delivered' };
    case 'delivered':
      return { nextStatus: 'COMPLETED', label: 'Mark as Completed' };
    default:
      return null;
  }
};

// --- SUB-COMPONENTS for OrderCard ---

const AddressTimeline = ({ pickup, delivery }: { pickup: string; delivery: string }) => (
  <View style={styles.timelineContainer}>
    <View style={styles.timelineLine} />
    <View style={styles.timelineRow}>
      <View style={[styles.timelineDot, { backgroundColor: '#10B981' }]} />
      <Text style={styles.addressText} numberOfLines={1}>
        <Text style={styles.addressLabel}>From: </Text>
        {pickup}
      </Text>
    </View>
    <View style={styles.timelineRow}>
      <View style={[styles.timelineDot, { backgroundColor: '#EF4444' }]} />
      <Text style={styles.addressText} numberOfLines={1}>
        <Text style={styles.addressLabel}>To: </Text>
        {delivery}
      </Text>
    </View>
  </View>
);

const OrderSummary = ({ amount, isCod, date }: { amount: number; isCod: boolean; date: string }) => (
  <View style={styles.summaryContainer}>
    <View style={styles.summaryItem}>
      <DollarSign size={16} color="#059669" />
      <Text style={styles.totalAmount}>ETB {amount.toFixed(2)}</Text>
      {isCod && <Text style={styles.codText}>(COD)</Text>}
    </View>
    <View style={styles.summaryItem}>
      <Clock size={16} color="#6B7280" />
      <Text style={styles.orderTime}>{new Date(date).toLocaleDateString()}</Text>
    </View>
  </View>
);

const CollapsibleItemsList = ({ items }: { items: Order['items'] }) => {
  const [expanded, setExpanded] = useState(false);

  const toggleExpand = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpanded(!expanded);
  };

  const getProductName = (productId: string) => {
    // In a real app, this should come from a context or a data store
    const productNames = {
      '1': 'T-shirt', '2': 'Trousers', '3': 'Jacket', '4': 'Dress', '5': 'Shirt',
      '6': 'Jeans', '7': 'Sweater', '8': 'Blouse', '9': 'Suit', '10': 'Skirt',
      '11': 'Underwear', '12': 'Bedsheet', '13': 'Towel', '14': 'Curtain', '15': 'Blanket'
    };
    return productNames[productId] || `Item ${productId}`;
  };

  return (
    <View>
      <TouchableOpacity onPress={toggleExpand} style={styles.itemsHeader}>
        <Text style={styles.itemsTitle}>Order Items ({items.length})</Text>
        {expanded ? <ChevronUp size={20} color="#0066FF" /> : <ChevronDown size={20} color="#64748B" />}
      </TouchableOpacity>
      {expanded && (
        <View style={styles.itemsList}>
          {items.map((item) => (
            <Text key={item.id} style={styles.itemText}>
              • {getProductName(item.product_id)} ({item.service_type}) x{item.quantity}
            </Text>
          ))}
        </View>
      )}
    </View>
  );
};

// --- MAIN CARD COMPONENT ---

const OrderCard = React.memo(({ item, onUpdateStatus }: { item: Order; onUpdateStatus: (id: string, status: string) => void }) => {
  const statusProps = getStatusProps(item.status);
  const action = getNextStatusAction(item.status);

  return (
    <View style={styles.orderCard}>
      <View style={styles.orderHeader}>
        <View style={styles.orderIdContainer}>
          <Text style={styles.orderId}>Order #{item.id.slice(-8)}</Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: statusProps.color }]}>
          {statusProps.icon}
          <Text style={styles.statusText}>{statusProps.label}</Text>
        </View>
      </View>

      <AddressTimeline pickup={item.pickup_address} delivery={item.delivery_address} />
      <OrderSummary amount={item.total_amount} isCod={item.cash_on_delivery} date={item.created_at} />

      <View style={styles.separator} />

      <CollapsibleItemsList items={item.items} />

      {item.notes && (
        <Text style={styles.notesText}>
          <Text style={styles.notesLabel}>Note: </Text>
          {item.notes}
        </Text>
      )}

      {action && (
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => onUpdateStatus(item.id, action.nextStatus)}
        >
          <LinearGradient
            colors={['#007BFF', '#0056b3']}
            style={styles.actionButtonGradient}
            start={{ x: 0, y: 0.5 }}
            end={{ x: 1, y: 0.5 }}
          >
            <Text style={styles.actionButtonText}>{action.label}</Text>
            <CheckCircle size={16} color="#FFFFFF" />
          </LinearGradient>
        </TouchableOpacity>
      )}
    </View>
  );
});

// --- SCREEN COMPONENT ---

export default function OrdersScreen() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<OrderStatus>('active');
  const router = useRouter();
  const { t, language, currentLanguageInfo } = useTranslation();
  
  // Debug logging
  useEffect(() => {
    console.log('Current language:', language);
    console.log('Current language info:', currentLanguageInfo);
    console.log('Translation test:', t('orders.myOrders'));
    console.log('Active orders translation:', t('dashboard.activeOrders'));
    console.log('Completed orders translation:', t('orders.completedOrders'));
    console.log('Cancelled orders translation:', t('orders.cancelledOrders'));
  }, [language, currentLanguageInfo, t]);

  // Function to get proper translation for tabs
  const getTabTranslation = (tab: string) => {
    // Direct translation mapping
    switch (tab) {
      case 'active':
        return t('dashboard.activeOrders');
      case 'completed':
        return t('orders.completedOrders');
      case 'cancelled':
        return t('orders.cancelledOrders');
      default:
        return tab;
    }
  };

  useEffect(() => {
    checkAuthAndLoadOrders();
  }, []);

  const checkAuthAndLoadOrders = async () => {
    try {
      const storedUser = await AsyncStorage.getItem('user');
      if (!storedUser) {
        router.replace('/login');
        return;
      }
      await fetchOrders();
    } catch (error) {
      console.error('Auth check failed:', error);
      router.replace('/login');
    }
  };

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const response = await apiService.getDriverOrders();
      setOrders(response);
    } catch (error) {
      console.error('Failed to fetch orders:', error);
      Alert.alert('Error', 'Failed to load orders');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const updateOrderStatus = async (orderId: string, newStatus: string) => {
    try {
      await apiService.updateOrderStatus(orderId, newStatus);
      Alert.alert('Success', `Order marked as ${newStatus}`);
      await fetchOrders();
    } catch (error) {
      console.error('Failed to update order:', error);
      Alert.alert('Error', 'Failed to update order status');
    }
  };
  
  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchOrders();
  }, []);

  const filteredOrders = useMemo(() => {
    const activeStatuses = ['assigned', 'ready_for_pickup', 'out_for_delivery'];
    return orders.filter(order => {
      const status = order.status.toLowerCase();
      if (activeTab === 'active') return activeStatuses.includes(status);
      if (activeTab === 'completed') return status === 'completed' || status === 'delivered';
      if (activeTab === 'cancelled') return status === 'cancelled';
      return false;
    }).sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }, [orders, activeTab]);

  if (loading && !refreshing) {
    return (
      <LinearGradient colors={['#0066FF', '#10B981']} style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#FFFFFF" />
        <Text style={styles.loadingText}>Loading orders...</Text>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient colors={['#0066FF', '#10B981']} style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.headerTitle}>My Orders</Text>
            <Text style={styles.headerSubtitle}>Driver Dashboard</Text>
          </View>
          <LanguageSelector variant="dropdown" />
        </View>
      </View>

      <View style={styles.content}>
        <View style={styles.tabContainer}>
          {TABS.map(tab => (
            <TouchableOpacity
              key={tab}
              style={[styles.tab, activeTab === tab && styles.activeTab]}
              onPress={() => setActiveTab(tab)}
            >
              <Text style={[styles.tabText, activeTab === tab && styles.activeTabText]}>
                {(() => {
                  const translation = getTabTranslation(tab);
                  console.log(`Rendering tab ${tab}: ${translation}`);
                  return translation;
                })()}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <FlatList
          data={filteredOrders}
          renderItem={({ item }) => <OrderCard item={item} onUpdateStatus={updateOrderStatus} />}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContainer}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#0066FF']} />
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Package size={64} color="#94A3B8" />
              <Text style={styles.emptyTitle}>{t('orders.noOrdersFound')}</Text>
              <Text style={styles.emptySubtitle}>
                {t('orders.noOrdersFound')} {getTabTranslation(activeTab).toLowerCase()} {t('common.loading')}
              </Text>
            </View>
          }
          showsVerticalScrollIndicator={false}
        />
      </View>
    </LinearGradient>
  );
}

// --- STYLES ---

const styles = StyleSheet.create({
  // Main Layout
  container: { flex: 1 },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { color: '#FFFFFF', fontSize: 16, fontFamily: 'Inter-SemiBold', marginTop: 16 },
  header: { paddingTop: 60, paddingHorizontal: 24, paddingBottom: 20 },
  headerTop: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'flex-start' 
  },
  headerTitle: { fontSize: 32, fontFamily: 'Inter-Bold', color: '#FFFFFF', marginBottom: 4 },
  headerSubtitle: { fontSize: 16, fontFamily: 'Inter-Regular', color: '#E2E8F0' },
  content: {
    flex: 1,
    backgroundColor: '#F1F5F9', // Lighter background
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  listContainer: { paddingHorizontal: 16, paddingBottom: 100, paddingTop: 16 },
  separator: { height: 1, backgroundColor: '#E2E8F0', marginVertical: 12 },

  // Tabs
  tabContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 16,
    paddingTop: 16,
    backgroundColor: '#F1F5F9'
  },
  tab: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 20,
  },
  activeTab: {
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 3,
  },
  tabText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 14,
    color: '#64748B',
  },
  activeTabText: {
    color: '#0066FF',
  },

  // Order Card
  orderCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#999',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  orderIdContainer: {},
  orderId: { fontSize: 18, fontFamily: 'Inter-Bold', color: '#1E293B' },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 16,
  },
  statusText: { fontSize: 12, fontFamily: 'Inter-Bold', color: '#FFFFFF', marginLeft: 6 },

  // Address Timeline
  timelineContainer: { marginBottom: 16, paddingLeft: 10 },
  timelineLine: {
    position: 'absolute',
    left: 4,
    top: 8,
    bottom: 8,
    width: 2,
    backgroundColor: '#CBD5E1',
  },
  timelineRow: { flexDirection: 'row', alignItems: 'center', marginVertical: 4 },
  timelineDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    borderWidth: 2,
    borderColor: '#F1F5F9',
    position: 'absolute',
    left: 0,
  },
  addressText: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: '#334155',
    marginLeft: 20,
    flex: 1,
  },
  addressLabel: { fontFamily: 'Inter-SemiBold' },

  // Summary Section
  summaryContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  summaryItem: { flexDirection: 'row', alignItems: 'center' },
  totalAmount: { fontSize: 18, fontFamily: 'Inter-Bold', color: '#059669', marginLeft: 6 },
  codText: { fontSize: 12, color: '#059669', fontFamily: 'Inter-Regular', marginLeft: 4 },
  orderTime: { fontSize: 14, fontFamily: 'Inter-Regular', color: '#6B7280', marginLeft: 6 },

  // Items List
  itemsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
  },
  itemsTitle: { fontSize: 14, fontFamily: 'Inter-SemiBold', color: '#374151' },
  itemsList: { marginTop: 8, paddingLeft: 8 },
  itemText: { fontSize: 14, fontFamily: 'Inter-Regular', color: '#475569', marginBottom: 6 },

  // Notes
  notesText: {
    fontSize: 13,
    fontFamily: 'Inter-Regular',
    color: '#64748B',
    marginTop: 12,
    padding: 10,
    backgroundColor: '#F8FAFC',
    borderRadius: 8,
  },
  notesLabel: { fontFamily: 'Inter-SemiBold' },
  
  // Action Button
  actionButton: { borderRadius: 12, marginTop: 16, overflow: 'hidden' },
  actionButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    gap: 10,
  },
  actionButtonText: { fontSize: 16, fontFamily: 'Inter-Bold', color: '#FFFFFF' },

  // Empty State
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 80,
  },
  emptyTitle: {
    fontSize: 20,
    fontFamily: 'Inter-Bold',
    color: '#374151',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 16,
    fontFamily: 'Inter-Regular',
    color: '#6B7280',
    textAlign: 'center',
    paddingHorizontal: 20,
  },
});