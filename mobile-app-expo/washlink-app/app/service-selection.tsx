import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  FlatList,
  Dimensions,
  RefreshControl,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { ArrowLeft, Hand, Cog, Diamond, Package, Plus, Star, Clock } from 'lucide-react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  FadeInRight,
} from 'react-native-reanimated';
import { apiService, Item } from '@/services/api';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { useLanguage } from '@/context/LanguageContext';

const { width } = Dimensions.get('window');

interface ServiceType {
  id: string;
  name: string;
  icon: React.ReactNode;
  color: string;
  description: string;
}

const ServiceSelectionScreen: React.FC = () => {
  const { user } = useAuth();
  const { addToCart, itemCount, openCart } = useCart();
  const { showToast } = useToast();
  const { t, language } = useLanguage();
  
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedService, setSelectedService] = useState<string>('');
  const [showItems, setShowItems] = useState(false);

  const scaleValue = useSharedValue(1);

  const serviceTypes: ServiceType[] = [
    {
      id: 'hand_laundry',
      name: t('services.hand_laundry'),
      icon: <Hand size={40} color="white" />,
      color: '#10B981',
      description: t('services.hand_laundry_desc'),
    },
    {
      id: 'machine',
      name: t('services.machine'),
      icon: <Cog size={40} color="white" />,
      color: '#F59E0B',
      description: t('services.machine_desc'),
    },
    {
      id: 'premium',
      name: t('services.premium'),
      icon: <Diamond size={40} color="white" />,
      color: '#3B82F6',
      description: t('services.premium_desc'),
    },
  ];

  useEffect(() => {
    if (selectedService) {
      loadItemsByService();
    }
  }, [selectedService]);

  const loadItemsByService = async () => {
    try {
      setLoading(true);
      // Load ALL items - service type is only used when adding to cart, not for filtering
      const response = await apiService.getItems();
      if (response.data) {
        setItems(response.data);
        setShowItems(true);
      } else {
        setItems([]);
      }
    } catch (error) {
      console.error('Failed to load items:', error);
      showToast(t('errors.load_items'), 'error');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    if (selectedService) {
      setRefreshing(true);
      await loadItemsByService();
      setRefreshing(false);
    }
  };

  const handleServiceSelect = (serviceId: string) => {
    scaleValue.value = withSpring(0.95, { duration: 100 }, () => {
      scaleValue.value = withSpring(1, { duration: 100 });
    });
    
    setSelectedService(serviceId);
    const service = serviceTypes.find(s => s.id === serviceId);
    if (service) {
      showToast(`${service.name} ${t('services.selected')}!`, 'success');
    }
  };

  const handleAddToCart = (item: Item) => {
    addToCart({
      id: item.id,
      name: item.name,
      price: item.price,
      quantity: 1,
      selectedService: selectedService,
      description: item.description,
      estimatedTime: item.estimated_time,
      category: selectedService,
      currency: item.currency,
      is_active: item.is_active,
      created_at: item.created_at,
      updated_at: item.updated_at,
    });
    showToast(`${item.name} ${t('cart.added')}`, 'success');
  };

  const animatedButtonStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: scaleValue.value }],
    };
  });

  const renderServiceCard = (service: ServiceType) => (
    <Animated.View entering={FadeInRight.delay(serviceTypes.indexOf(service) * 100).duration(300)}>
      <TouchableOpacity
        style={[
          styles.serviceCard,
          { backgroundColor: service.color },
          selectedService === service.id && styles.selectedServiceCard,
        ]}
        onPress={() => handleServiceSelect(service.id)}
        activeOpacity={0.8}
      >
        <View style={styles.serviceIconContainer}>
          {service.icon}
        </View>
        <Text style={styles.serviceName}>{service.name}</Text>
        <Text style={styles.serviceDescription}>{service.description}</Text>
        {selectedService === service.id && (
          <View style={styles.selectedIndicator}>
            <Star size={16} color="white" fill="white" />
          </View>
        )}
      </TouchableOpacity>
    </Animated.View>
  );

  const renderItemCard = (item: Item) => (
    <View style={styles.itemCard}>
      <View style={styles.itemHeader}>
        <Text style={styles.itemName}>{item.name}</Text>
        <Text style={styles.itemPrice}>
          {item.price} {item.currency}
        </Text>
      </View>
      <Text style={styles.itemDescription}>{item.description}</Text>
      <View style={styles.itemFooter}>
        <View style={styles.itemMeta}>
          <Clock size={14} color="#6B7280" />
          <Text style={styles.itemTime}>{item.estimated_time}</Text>
        </View>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => handleAddToCart(item)}
        >
          <Plus size={16} color="white" />
          <Text style={styles.addButtonText}>{t('cart.add')}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar style="light" />
      <LinearGradient
        colors={['#1F2937', '#111827']}
        style={styles.background}
      />
      
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <ArrowLeft size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t('services.select_service')}</Text>
        <TouchableOpacity style={styles.cartButton} onPress={openCart}>
          <Package size={24} color="white" />
          {itemCount > 0 && (
            <View style={styles.cartBadge}>
              <Text style={styles.cartBadgeText}>{itemCount}</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="white" />
        }
      >
        <Text style={styles.sectionTitle}>{t('services.choose_type')}</Text>
        <View style={styles.servicesContainer}>
          {serviceTypes.map(renderServiceCard)}
        </View>

        {showItems && selectedService && (
          <>
            <Text style={styles.sectionTitle}>
              {t('services.available_items')} - {serviceTypes.find(s => s.id === selectedService)?.name}
            </Text>
            {loading ? (
              <View style={styles.loadingContainer}>
                <Text style={styles.loadingText}>{t('common.loading')}</Text>
              </View>
            ) : items.length > 0 ? (
              <View style={styles.itemsContainer}>
                {items.map(renderItemCard)}
              </View>
            ) : (
              <View style={styles.emptyContainer}>
                <Package size={48} color="#6B7280" />
                <Text style={styles.emptyText}>{t('services.no_items')}</Text>
              </View>
            )}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#111827',
  },
  background: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    paddingTop: 20,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
    flex: 1,
    textAlign: 'center',
    marginHorizontal: 16,
  },
  cartButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  cartBadge: {
    position: 'absolute',
    top: -5,
    right: -5,
    backgroundColor: '#EF4444',
    borderRadius: 10,
    width: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cartBadgeText: {
    color: 'white',
    fontSize: 10,
    fontWeight: 'bold',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 16,
    marginTop: 20,
  },
  servicesContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  serviceCard: {
    width: width * 0.28,
    height: 140,
    borderRadius: 16,
    padding: 12,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  selectedServiceCard: {
    borderWidth: 2,
    borderColor: 'white',
  },
  serviceIconContainer: {
    marginBottom: 8,
  },
  serviceName: {
    fontSize: 12,
    fontWeight: 'bold',
    color: 'white',
    textAlign: 'center',
    marginBottom: 4,
  },
  serviceDescription: {
    fontSize: 10,
    color: 'rgba(255, 255, 255, 0.8)',
    textAlign: 'center',
    lineHeight: 12,
  },
  selectedIndicator: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 12,
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemsContainer: {
    paddingBottom: 20,
  },
  itemCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  itemName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: 'white',
    flex: 1,
    marginRight: 12,
  },
  itemPrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#10B981',
  },
  itemDescription: {
    fontSize: 14,
    color: '#9CA3AF',
    marginBottom: 12,
    lineHeight: 18,
  },
  itemFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  itemMeta: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  itemTime: {
    fontSize: 12,
    color: '#6B7280',
    marginLeft: 4,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#10B981',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  addButtonText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
    marginLeft: 4,
  },
  loadingContainer: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  loadingText: {
    color: 'white',
    fontSize: 16,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    color: '#6B7280',
    fontSize: 16,
    marginTop: 12,
  },
});

export default ServiceSelectionScreen;
