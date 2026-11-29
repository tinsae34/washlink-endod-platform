import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { Receipt, Package, Clock, CircleCheck as CheckCircle, Circle as XCircle, Truck, MapPin, Phone, CircleAlert as AlertCircle } from 'lucide-react-native';
import Animated, { 
  FadeInRight,
  Layout
} from 'react-native-reanimated';
import { apiService, Order, OrderStatus } from '@/services/api';
import { useAuth } from '@/context/AuthContext';

const getStatusColor = (status: OrderStatus) => {
  switch (status) {
    case OrderStatus.PENDING:
      return '#F59E0B';
    case OrderStatus.ASSIGNED:
      return '#8B5CF6';
    case OrderStatus.ACCEPTED:
      return '#3B82F6';
    case OrderStatus.REJECTED:
      return '#EF4444';
    case OrderStatus.IN_PROGRESS:
      return '#06B6D4';
    case OrderStatus.READY_FOR_PICKUP:
      return '#10B981';
    case OrderStatus.OUT_FOR_DELIVERY:
      return '#8B5CF6';
    case OrderStatus.DELIVERED:
      return '#10B981';
    case OrderStatus.COMPLETED:
      return '#10B981';
    case OrderStatus.CANCELLED:
      return '#EF4444';
    default:
      return '#6B7280';
  }
};

const getStatusIcon = (status: OrderStatus) => {
  switch (status) {
    case OrderStatus.PENDING:
      return Clock;
    case OrderStatus.ASSIGNED:
      return CheckCircle;
    case OrderStatus.ACCEPTED:
      return CheckCircle;
    case OrderStatus.REJECTED:
      return XCircle;
    case OrderStatus.IN_PROGRESS:
      return Package;
    case OrderStatus.READY_FOR_PICKUP:
      return Package;
    case OrderStatus.OUT_FOR_DELIVERY:
      return Truck;
    case OrderStatus.DELIVERED:
      return CheckCircle;
    case OrderStatus.COMPLETED:
      return CheckCircle;
    case OrderStatus.CANCELLED:
      return XCircle;
    default:
      return AlertCircle;
  }
};

const getStatusText = (status: OrderStatus) => {
  switch (status) {
    case OrderStatus.PENDING:
      return 'Pending';
    case OrderStatus.ASSIGNED:
      return 'Assigned';
    case OrderStatus.ACCEPTED:
      return 'Accepted';
    case OrderStatus.REJECTED:
      return 'Rejected';
    case OrderStatus.IN_PROGRESS:
      return 'In Progress';
    case OrderStatus.READY_FOR_PICKUP:
      return 'Ready for Pickup';
    case OrderStatus.OUT_FOR_DELIVERY:
      return 'Out for Delivery';
    case OrderStatus.DELIVERED:
      return 'Delivered';
    case OrderStatus.COMPLETED:
      return 'Completed';
    case OrderStatus.CANCELLED:
      return 'Cancelled';
    default:
      return 'Unknown';
  }
};

const OrdersScreen: React.FC = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    try {
      const response = await apiService.getMyOrders();
      if (response.data) {
        setOrders(response.data);
      }
    } catch (error) {
      console.error('Failed to load orders:', error);
      Alert.alert('Error', 'Failed to load orders. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadOrders();
    setRefreshing(false);
  };

 

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const renderOrderItem = ({ item, index }: { item: Order; index: number }) => {
    const StatusIcon = getStatusIcon(item.status);
    const statusColor = getStatusColor(item.status);
    const canCancel = item.status === OrderStatus.PENDING || item.status === OrderStatus.ACCEPTED;

    return (
      <Animated.View
        entering={FadeInRight.delay(index * 100)}
        layout={Layout.springify()}
        style={styles.orderCard}
      >
        <LinearGradient
          colors={['#ffffff', '#f8fafc']}
          style={styles.orderGradient}
        >
          <View style={styles.orderHeader}>
            <View style={styles.orderTitleContainer}>
              <Text style={styles.orderId}>Order #{item.id.slice(-6)}</Text>
              <Text style={styles.orderDate}>{formatDate(item.created_at)}</Text>
            </View>
            <View style={[styles.statusBadge, { backgroundColor: statusColor }]}>
              <StatusIcon color="#ffffff" size={16} />
              <Text style={styles.statusText}>{getStatusText(item.status)}</Text>
            </View>
          </View>

          <View style={styles.orderContent}>
            {/* Items Count */}
            <View style={styles.orderDetail}>
              <Package color="#6B7280" size={20} />
              <Text style={styles.orderDetailText}>
                {item.items.length} item{item.items.length !== 1 ? 's' : ''}
              </Text>
            </View>

            {/* Addresses */}
            <View style={styles.addressContainer}>
              <View style={styles.addressItem}>
                <MapPin color="#10B981" size={16} />
                <View style={styles.addressText}>
                  <Text style={styles.addressLabel}>Pickup</Text>
                  <Text style={styles.addressValue} numberOfLines={2}>
                    {item.pickup_address}
                  </Text>
                </View>
              </View>
              
              {item.delivery && (
                <View style={styles.addressItem}>
                  <MapPin color="#3B82F6" size={16} />
                  <View style={styles.addressText}>
                    <Text style={styles.addressLabel}>Delivery</Text>
                    <Text style={styles.addressValue} numberOfLines={2}>
                      {item.delivery_address}
                    </Text>
                  </View>
                </View>
              )}
            </View>

            {/* Payment Info */}
            <View style={styles.paymentInfo}>
              <View style={styles.totalAmount}>
                <Text style={styles.totalLabel}>Total Amount</Text>
                <Text style={styles.totalValue}>
                  ETB {item.total_amount.toFixed(2)}
                </Text>
              </View>
              <View style={styles.paymentStatus}>
                <Text style={styles.paymentLabel}>Payment</Text>
                <Text style={[
                  styles.paymentValue,
                  { color: item.payment_status === 'paid' ? '#10B981' : '#F59E0B' }
                ]}>
                  {item.payment_status === 'paid' ? 'Paid' : 'Pending'}
                </Text>
              </View>
            </View>

            {/* Notes */}
            {item.notes && (
              <View style={styles.notesContainer}>
                <Text style={styles.notesLabel}>Notes:</Text>
                <Text style={styles.notesText}>{item.notes}</Text>
              </View>
            )}
          </View>

          {/* Actions */}
          
        </LinearGradient>
      </Animated.View>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar style="light" backgroundColor="#10B981" />
        <LinearGradient
          colors={['#10B981', '#3B82F6']}
          style={styles.header}
        >
          <View style={styles.headerContent}>
            <Receipt color="#ffffff" size={32} />
            <View style={styles.headerText}>
              <Text style={styles.headerTitle}>My Orders</Text>
              <Text style={styles.headerSubtitle}>Loading...</Text>
            </View>
          </View>
        </LinearGradient>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading your orders...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" backgroundColor="#10B981" />
      
      {/* Header */}
      <LinearGradient
        colors={['#10B981', '#3B82F6']}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <Receipt color="#ffffff" size={32} />
          <View style={styles.headerText}>
            <Text style={styles.headerTitle}>My Orders</Text>
            <Text style={styles.headerSubtitle}>
              {orders.length} order{orders.length !== 1 ? 's' : ''}
            </Text>
          </View>
        </View>
      </LinearGradient>

      {/* Orders List */}
      {orders.length === 0 ? (
        <View style={styles.emptyContainer}>
          <View style={styles.emptyIconContainer}>
            <LinearGradient
              colors={['#F3F4F6', '#E5E7EB']}
              style={styles.emptyIconBackground}
            >
              <Receipt color="#9CA3AF" size={64} />
            </LinearGradient>
          </View>
          
          <Text style={styles.emptyTitle}>No Orders Yet</Text>
          <Text style={styles.emptySubtitle}>
            Your orders will appear here once you place them.
          </Text>
        </View>
      ) : (
        <FlatList
          data={orders}
          renderItem={renderOrderItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
          refreshing={refreshing}
          onRefresh={onRefresh}
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  header: {
    paddingVertical: 20,
    paddingHorizontal: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerText: {
    flex: 1,
    marginLeft: 16,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  headerSubtitle: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    marginTop: 2,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#6B7280',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  emptyIconContainer: {
    marginBottom: 24,
  },
  emptyIconBackground: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
    textAlign: 'center',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 24,
  },
  listContainer: {
    padding: 16,
  },
  orderCard: {
    marginBottom: 16,
    borderRadius: 20,
    overflow: 'hidden',
  },
  orderGradient: {
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    padding: 16,
    paddingBottom: 12,
  },
  orderTitleContainer: {
    flex: 1,
  },
  orderId: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
  },
  orderDate: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 2,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginLeft: 12,
  },
  statusText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
  },
  orderContent: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  orderDetail: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  orderDetailText: {
    fontSize: 14,
    color: '#6B7280',
    marginLeft: 8,
    fontWeight: '500',
  },
  addressContainer: {
    marginBottom: 12,
  },
  addressItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  addressText: {
    flex: 1,
    marginLeft: 8,
  },
  addressLabel: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '600',
    marginBottom: 2,
  },
  addressValue: {
    fontSize: 14,
    color: '#111827',
    lineHeight: 18,
  },
  paymentInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    marginBottom: 12,
  },
  totalAmount: {
    flex: 1,
  },
  totalLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 2,
  },
  totalValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#10B981',
  },
  paymentStatus: {
    alignItems: 'flex-end',
  },
  paymentLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 2,
  },
  paymentValue: {
    fontSize: 14,
    fontWeight: '600',
  },
  notesContainer: {
    backgroundColor: '#F9FAFB',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  notesLabel: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '600',
    marginBottom: 4,
  },
  notesText: {
    fontSize: 14,
    color: '#111827',
    lineHeight: 18,
  },
  orderActions: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  cancelButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  cancelButtonText: {
    color: '#EF4444',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
  },
});

export default OrdersScreen;