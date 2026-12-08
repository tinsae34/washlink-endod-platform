import { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  RefreshControl,
  TouchableOpacity,
  TextInput,
  Modal,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { shopAPI, ShopStock, MenuItem } from '@/lib/api';
import { Package, Edit2, X, CheckCircle, XCircle } from 'lucide-react-native';
import { useAuth } from '@/contexts/AuthContext';

interface MenuWithStock extends MenuItem {
  stockInfo?: ShopStock;
  hasStock: boolean;
}

export default function StockScreen() {
  const [menuItems, setMenuItems] = useState<MenuWithStock[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [editingItem, setEditingItem] = useState<MenuWithStock | null>(null);
  const [editQuantity, setEditQuantity] = useState('');
  const [editInStock, setEditInStock] = useState(true);
  const [updating, setUpdating] = useState(false);
  const { shop } = useAuth();

  useEffect(() => {
    fetchInventory();
  }, []);

  const fetchInventory = async () => {
    try {
      setLoading(true);
      // Fetch all menu items and shop's inventory
      const [allMenuItems, shopInventory] = await Promise.all([
        shopAPI.getMenuItems(),
        shopAPI.getMyInventory()
      ]);

      // Create a map of menu items with their stock info
      const stockMap = new Map<string, ShopStock>();
      shopInventory.forEach(stock => {
        stockMap.set(stock.menu._id, stock);
      });

      // Merge menu items with stock info
      const mergedItems: MenuWithStock[] = allMenuItems.map(menuItem => {
        const stockInfo = stockMap.get(menuItem._id);
        return {
          ...menuItem,
          stockInfo,
          hasStock: !!stockInfo
        };
      });

      setMenuItems(mergedItems);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to fetch inventory');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchInventory();
    setRefreshing(false);
  }, []);

  const handleEditPress = (item: MenuWithStock) => {
    setEditingItem(item);
    setEditQuantity(item.stockInfo?.quantity?.toString() || '0');
    setEditInStock(item.stockInfo?.inStock ?? true);
  };

  const handleUpdateStock = async () => {
    if (!editingItem) return;

    try {
      setUpdating(true);
      const quantity = parseInt(editQuantity) || 0;
      
      const updatedStock = await shopAPI.updateStock(
        editingItem._id,
        editInStock,
        quantity
      );

      // Update local state
      setMenuItems(prev =>
        prev.map(item =>
          item._id === editingItem._id
            ? { 
                ...item, 
                stockInfo: updatedStock,
                hasStock: true
              }
            : item
        )
      );

      setEditingItem(null);
      Alert.alert('Success', 'Stock updated successfully');
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to update stock');
    } finally {
      setUpdating(false);
    }
  };

  const renderItem = ({ item }: { item: MenuWithStock }) => {
    const quantity = item.stockInfo?.quantity || 0;
    const inStock = item.stockInfo?.inStock ?? false;
    const isLowStock = quantity < 10 && quantity > 0 && inStock;
    const isOutOfStock = quantity === 0 || !inStock;
    const isActiveInStore = item.hasStock && inStock;

    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.cardTitleContainer}>
            <View style={styles.titleRow}>
              <Text style={styles.itemName}>{item.name}</Text>
              {isActiveInStore ? (
                <CheckCircle size={20} color="#34C759" />
              ) : (
                <XCircle size={20} color="#999" />
              )}
            </View>
            <Text style={styles.category}>{item.category.name}</Text>
          </View>
          <Text style={styles.price}>ETB {item.price.toFixed(2)}</Text>
        </View>

        {item.description ? (
          <Text style={styles.description}>{item.description}</Text>
        ) : null}

        <View style={styles.statusBadge}>
          <Text style={styles.statusText}>
            {isActiveInStore ? '✓ Active in Store' : '○ Not Active'}
          </Text>
        </View>

        <View style={styles.stockRow}>
          <View style={styles.stockContainer}>
            <Package
              size={16}
              color={isOutOfStock ? '#FF3B30' : isLowStock ? '#FF9500' : '#34C759'}
            />
            <Text
              style={[
                styles.stock,
                isOutOfStock && styles.stockOut,
                isLowStock && styles.stockLow,
              ]}>
              {!item.hasStock
                ? 'Not set up'
                : isOutOfStock
                ? 'Out of Stock'
                : `${quantity} in stock${isLowStock ? ' (Low)' : ''}`}
            </Text>
          </View>

          <TouchableOpacity
            style={styles.editButton}
            onPress={() => handleEditPress(item)}>
            <Edit2 size={18} color="#FF6B00" />
            <Text style={styles.editButtonText}>Update</Text>
          </TouchableOpacity>
        </View>

        {item.stockInfo?.lastUpdated && (
          <Text style={styles.lastUpdated}>
            Last updated: {new Date(item.stockInfo.lastUpdated).toLocaleString()}
          </Text>
        )}
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#FF6B00" />
        <Text style={styles.loadingText}>Loading inventory...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Stock Management</Text>
        <Text style={styles.headerSubtitle}>
          {shop?.name || 'Your Shop'} - {menuItems.length} items
        </Text>
        <Text style={styles.headerInfo}>
          {menuItems.filter(i => i.hasStock && i.stockInfo?.inStock).length} active in store
        </Text>
      </View>

      <FlatList
        data={menuItems}
        renderItem={renderItem}
        keyExtractor={(item) => item._id}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#FF6B00"
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Package size={64} color="#CCC" />
            <Text style={styles.emptyText}>No inventory items yet</Text>
            <Text style={styles.emptySubtext}>Pull down to refresh</Text>
          </View>
        }
      />

      {/* Edit Modal */}
      <Modal
        visible={!!editingItem}
        transparent
        animationType="slide"
        onRequestClose={() => setEditingItem(null)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Update Stock</Text>
              <TouchableOpacity onPress={() => setEditingItem(null)}>
                <X size={24} color="#666" />
              </TouchableOpacity>
            </View>

            {editingItem && (
              <>
                <Text style={styles.modalItemName}>{editingItem.name}</Text>

                <View style={styles.formGroup}>
                  <Text style={styles.label}>Quantity</Text>
                  <TextInput
                    style={styles.input}
                    value={editQuantity}
                    onChangeText={setEditQuantity}
                    keyboardType="numeric"
                    placeholder="Enter quantity"
                  />
                </View>

                <View style={styles.formGroup}>
                  <Text style={styles.label}>Availability</Text>
                  <View style={styles.toggleContainer}>
                    <TouchableOpacity
                      style={[
                        styles.toggleButton,
                        editInStock && styles.toggleButtonActive,
                      ]}
                      onPress={() => setEditInStock(true)}>
                      <Text
                        style={[
                          styles.toggleButtonText,
                          editInStock && styles.toggleButtonTextActive,
                        ]}>
                        In Stock
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[
                        styles.toggleButton,
                        !editInStock && styles.toggleButtonActive,
                      ]}
                      onPress={() => setEditInStock(false)}>
                      <Text
                        style={[
                          styles.toggleButtonText,
                          !editInStock && styles.toggleButtonTextActive,
                        ]}>
                        Out of Stock
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>

                <TouchableOpacity
                  style={[styles.updateButton, updating && styles.updateButtonDisabled]}
                  onPress={handleUpdateStock}
                  disabled={updating}>
                  {updating ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <Text style={styles.updateButtonText}>Update Stock</Text>
                  )}
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F8F8',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8F8F8',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  header: {
    backgroundColor: '#FFFFFF',
    padding: 24,
    paddingTop: 60,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: '700',
    color: '#FF6B00',
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#666',
    marginTop: 4,
  },
  headerInfo: {
    fontSize: 14,
    color: '#34C759',
    marginTop: 4,
    fontWeight: '600',
  },
  list: {
    padding: 16,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  cardTitleContainer: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  itemName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
    flex: 1,
  },
  category: {
    fontSize: 12,
    color: '#FF6B00',
    fontWeight: '500',
    textTransform: 'uppercase',
  },
  price: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FF6B00',
  },
  description: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
    lineHeight: 20,
  },
  statusBadge: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: '#F5F5F5',
    alignSelf: 'flex-start',
    marginBottom: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666',
  },
  stockRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  stockContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  stock: {
    fontSize: 14,
    color: '#34C759',
    fontWeight: '500',
  },
  stockLow: {
    color: '#FF9500',
  },
  stockOut: {
    color: '#FF3B30',
  },
  editButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFF5F0',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  editButtonText: {
    color: '#FF6B00',
    fontWeight: '600',
    fontSize: 14,
  },
  lastUpdated: {
    fontSize: 11,
    color: '#999',
    marginTop: 8,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 18,
    color: '#666',
    marginTop: 16,
    fontWeight: '600',
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    marginTop: 8,
  },
  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: 40,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#000',
  },
  modalItemName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FF6B00',
    marginBottom: 24,
  },
  formGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  toggleContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  toggleButton: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#E0E0E0',
    alignItems: 'center',
  },
  toggleButtonActive: {
    borderColor: '#FF6B00',
    backgroundColor: '#FFF5F0',
  },
  toggleButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
  },
  toggleButtonTextActive: {
    color: '#FF6B00',
  },
  updateButton: {
    backgroundColor: '#FF6B00',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 8,
  },
  updateButtonDisabled: {
    opacity: 0.6,
  },
  updateButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
  },
});
