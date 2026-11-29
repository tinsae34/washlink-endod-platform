import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  FlatList,
  Dimensions,
  Image,
  RefreshControl,
  Alert,
  Platform,
  TextInput,
  Modal,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Bell, Search, Star, Clock, Truck, Plus, Globe, ShoppingCart } from 'lucide-react-native';
import { router } from 'expo-router';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  useAnimatedScrollHandler,
  interpolate,
  runOnJS,
  withSpring,
  withSequence,
} from 'react-native-reanimated';
import { apiService, Item } from '@/services/api';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { useLanguage } from '@/context/LanguageContext';
import LanguageSelector from '@/components/LanguageSelector';

const { width } = Dimensions.get('window');
const BANNER_WIDTH = width - 32;

const banners = [
  {
    id: '1',
    title: 'እንኳን ወደ እንዶድ በሰላም መጣቹህ',
    subtitle: 'Hurry up! for First Order',
    image: 'https://images.pexels.com/photos/5591581/pexels-photo-5591581.jpeg?auto=compress&cs=tinysrgb&w=800',
    color: '#10B981',
  },
  {
    id: '2',
    title: 'Express Service',
    subtitle: 'Same Day Delivery',
    image: 'https://images.pexels.com/photos/5591664/pexels-photo-5591664.jpeg?auto=compress&cs=tinysrgb&w=800',
    color: '#3B82F6',
  },
  {
    id: '3',
    title: 'Bulk Orders',
    subtitle: 'Special Pricing Available',
    image: 'https://images.pexels.com/photos/5591578/pexels-photo-5591578.jpeg?auto=compress&cs=tinysrgb&w=800',
    color: '#8B5CF6',
  },
];

// Static choices data - translations will be applied dynamically
const choicesData = [
  { id: 'hand_laundry', icon: 'water', color: '#10B981' },
  { id: 'machine', icon: 'settings', color: '#F59E0B' },
  { id: 'premium', icon: 'sparkles', color: '#3B82F6' },
];

const HomeScreen: React.FC = () => {
  const { user } = useAuth();
  const { addToCart, itemCount, openCart } = useCart();
  const { showToast } = useToast();
  const { t, language } = useLanguage();
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedChoice, setSelectedChoice] = useState('');
  const [showLanguageSelector, setShowLanguageSelector] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedItem, setSelectedItem] = useState<Item | null>(null);
  const [showItemModal, setShowItemModal] = useState(false);
  const [showItemsListModal, setShowItemsListModal] = useState(false);
  const scrollY = useSharedValue(0);
  const bannerScrollX = useSharedValue(0);
  const cartBadgeScale = useSharedValue(1);

  const [currentBannerIndex, setCurrentBannerIndex] = useState(0);
  const flatListRef = useRef<FlatList>(null);

  // Filter items based on search query
  const filteredItems = items.filter(item =>
    item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  console.log('Total items:', items.length, 'Filtered items:', filteredItems.length, 'Search query:', searchQuery);

  useEffect(() => {
    loadItems();
  }, [selectedChoice, selectedCategory]);

  useEffect(() => {
    console.log('Modal state changed:', showItemModal, 'Selected item:', selectedItem?.name);
  }, [showItemModal, selectedItem]);

  const loadItems = async () => {
    try {
      // Only load items if a choice is selected
      if (!selectedChoice) {
        console.log('No choice selected, clearing items');
        setItems([]);
        setLoading(false);
        return;
      }
      
      console.log('Loading all items for choice:', selectedChoice);
      // Load ALL items - choice is only used for service_type in cart, not for filtering
      const response = await apiService.getItems();
      console.log('API Response:', response);
      console.log('Items loaded:', response.data?.length, 'items');
      
      if (response.error) {
        console.error('API Error:', response.error);
        showToast(response.error, 'error');
        setItems([]);
      } else if (response.data) {
        console.log('Setting items:', response.data);
        setItems(response.data);
      } else {
        console.log('No data in response');
        setItems([]);
      }
    } catch (error) {
      console.error('Failed to load items:', error);
      showToast('Failed to load items', 'error');
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadItems();
    setRefreshing(false);
  };

  const handleChoiceSelect = (choiceId: string) => {
    setSelectedChoice(choiceId);
    const choice = choicesData.find(c => c.id === choiceId);
    if (choice) {
      const choiceName = t(`choices.${choiceId}`);
      showToast(`${choiceName} ${t('choices.selected')}!`, 'success');
      // Open items list modal after selecting choice
      setShowItemsListModal(true);
    }
  };

  // Scroll handlers
  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (event) => {
      'worklet';
      if (event?.contentOffset?.y !== undefined) {
        scrollY.value = event.contentOffset.y;
      }
    },
  });

  const bannerScrollHandler = useAnimatedScrollHandler({
    onScroll: (event) => {
      'worklet';
      if (event?.contentOffset?.x !== undefined) {
        bannerScrollX.value = event.contentOffset.x;
        const index = Math.round(event.contentOffset.x / BANNER_WIDTH);
        runOnJS(setCurrentBannerIndex)(index);
      }
    },
  });

  // Web-specific scroll handlers
  const handleWebScroll = (event: any) => {
    'worklet';
    if (event?.contentOffset?.y !== undefined) {
      scrollY.value = event.contentOffset.y;
    }
  };

  const handleWebBannerScroll = (event: any) => {
    'worklet';
    if (event?.contentOffset?.x !== undefined) {
      const x = event.contentOffset.x;
      bannerScrollX.value = x;
      const index = Math.round(x / BANNER_WIDTH);
      runOnJS(setCurrentBannerIndex)(index);
    }
  };

  const headerStyle = useAnimatedStyle(() => {
    const scale = interpolate(scrollY.value, [0, 100], [1, 0.95], 'clamp');
    return {
      transform: [{ scale }],
    };
  });

  const cartBadgeStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: cartBadgeScale.value }],
    };
  });

  const handleAddToCart = (item: Item) => {
    // Check if a choice is selected
    if (!selectedChoice) {
      showToast(t('choices.select_first'), 'error');
      return;
    }

    const selectedChoiceData = choicesData.find(c => c.id === selectedChoice);
    const choiceName = t(`choices.${selectedChoice}`);

    addToCart({
      id: item.id,
      name: item.name,
      price: item.price,
      quantity: 1,
      selectedService: choiceName,
      description: item.description,
      estimatedTime: item.estimated_time,
      category: selectedChoice, // Store the choice ID
    });
    showToast(`${item.name} ${t('services.added_to_cart_with_choice')} ${choiceName}!`, 'success');
    
    // Animate cart badge
    cartBadgeScale.value = withSequence(
      withSpring(1.3, { damping: 8, stiffness: 200 }),
      withSpring(1, { damping: 8, stiffness: 200 })
    );
  };

  const renderBanner = ({ item }: { item: any }) => (
    <View style={[styles.bannerItem, { width: BANNER_WIDTH }]}>
      <LinearGradient colors={[item.color, `${item.color}CC`]} style={styles.bannerGradient}>
        <View style={styles.bannerContent}>
          <View style={styles.bannerText}>
            <Text style={styles.bannerTitle}>{item.title}</Text>
            <Text style={styles.bannerSubtitle}>{item.subtitle}</Text>
            <TouchableOpacity style={styles.bannerButton}>
              <Text style={styles.bannerButtonText}>Learn More</Text>
            </TouchableOpacity>
          </View>
          <Image source={{ uri: item.image }} style={styles.bannerImage} resizeMode="cover" />
        </View>
      </LinearGradient>
    </View>
  );

  const handleOpenItemModal = (item: Item) => {
    console.log('Opening modal for item:', item.name);
    setSelectedItem(item);
    setShowItemsListModal(false); // Close items list modal
    setShowItemModal(true); // Open item detail modal
  };

  const handleCloseItemModal = () => {
    setShowItemModal(false);
    setTimeout(() => setSelectedItem(null), 300);
  };

  const handleAddToCartFromModal = () => {
    if (selectedItem) {
      handleAddToCart(selectedItem);
      handleCloseItemModal();
    }
  };

  const renderServiceItem = ({ item }: { item: Item }) => {
    console.log('Rendering service item:', item.name);
    return (
      <View style={styles.serviceCard}>
        <TouchableOpacity 
          style={styles.serviceGradient}
          onPress={() => {
            console.log('Service card pressed:', item.name);
            handleOpenItemModal(item);
          }}
          activeOpacity={0.7}
          delayPressIn={0}
        >
          <LinearGradient 
            colors={['#ffffff', '#f8fafc']} 
            style={StyleSheet.absoluteFill}
            pointerEvents="none"
          />
          {/* Left: Icon */}
          <View style={styles.serviceHeader}>
            <View style={styles.serviceIconContainer}>
              <LinearGradient colors={['#10B981', '#3B82F6']} style={styles.serviceIcon}>
                <Ionicons name="shirt" size={24} color="#ffffff" />
              </LinearGradient>
            </View>
          </View>
          
          {/* Middle: Content */}
          <View style={styles.serviceContent}>
            <View style={styles.serviceTopRow}>
              <Text style={styles.serviceName} numberOfLines={1}>{item.name}</Text>
              <View style={styles.serviceBadge}>
                <Text style={styles.serviceBadgeText}>{item.category}</Text>
              </View>
            </View>
            <Text style={styles.serviceDescription} numberOfLines={2}>{item.description}</Text>
            <View style={styles.serviceDetails}>
              <View style={styles.serviceDetailItem}>
                <Clock color="#6B7280" size={14} />
                <Text style={styles.serviceDetailText}>{item.estimated_time}</Text>
              </View>
              <View style={styles.serviceDetailItem}>
                <Star color="#F59E0B" size={14} fill="#F59E0B" />
                <Text style={styles.serviceDetailText}>4.9</Text>
              </View>
            </View>
          </View>
          
          {/* Right: Price */}
          <View style={styles.servicePriceContainer}>
            <Text style={styles.servicePrice}>ETB {item.price.toFixed(2)}</Text>
          </View>
        </TouchableOpacity>
        
        {/* Add Button - Separate touchable */}
        <TouchableOpacity 
          style={styles.addButtonContainer}
          onPress={(e) => {
            e.stopPropagation();
            handleAddToCart(item);
          }}
          activeOpacity={0.7}
        >
          <LinearGradient colors={['#10B981', '#059669']} style={styles.addButtonGradient}>
            <Plus color="#ffffff" size={18} />
          </LinearGradient>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar style="light" backgroundColor="#10B981" />

      <Animated.View style={[styles.header, headerStyle]}>
        <LinearGradient
          colors={['#10B981', '#059669', '#3B82F6']}
          style={styles.headerGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          {/* Decorative circles that extend beyond screen */}
          <View style={styles.decorativeCircle1} />
          <View style={styles.decorativeCircle2} />

          <View style={styles.headerContent}>
            <View style={styles.headerLeft}>

              <Text style={styles.username}>{user?.full_name || 'User'}</Text>
              <View style={styles.userBadge}>
                <Star color="#F59E0B" size={12} fill="#F59E0B" />
                <Text style={styles.userBadgeText}>Premium</Text>
              </View>
            </View>
            <View style={styles.headerRight}>
              <TouchableOpacity
                style={styles.headerLanguageButton}
                onPress={() => setShowLanguageSelector(true)}
              >
                <Globe color="#ffffff" size={20} />
                <Text style={styles.headerLanguageText}>{language.toUpperCase()}</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.headerButton} onPress={openCart}>
                <View style={styles.notificationContainer}>
                  <Bell color="#ffffff" size={24} />
                  {itemCount > 0 && (
                    <View style={styles.badge}>
                      <Text style={styles.badgeText}>{itemCount}</Text>
                    </View>
                  )}
                </View>
              </TouchableOpacity>
            </View>
          </View>
        </LinearGradient>
      </Animated.View>

      {/* Advanced Search Bar with Shadow */}
      <View style={styles.searchContainer}>
        <View style={styles.searchWrapper}>
          <LinearGradient
            colors={['#10B981', '#3B82F6']}
            style={styles.searchGradientBorder}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
          >
            <View style={styles.searchInner}>
              <View style={styles.searchIconContainer}>
                <Search color="#10B981" size={20} />
              </View>
              <TextInput
                style={styles.searchInput}
                placeholder={t('common.search')}
                placeholderTextColor="#9CA3AF"
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
              {searchQuery.length > 0 && (
                <TouchableOpacity onPress={() => setSearchQuery('')} style={{ marginRight: 8 }}>
                  <Ionicons name="close-circle" size={20} color="#9CA3AF" />
                </TouchableOpacity>
              )}
              <TouchableOpacity style={styles.searchFilterButton}>
                <LinearGradient
                  colors={['#10B981', '#059669']}
                  style={styles.filterButtonGradient}
                >
                  <Ionicons name="options-outline" size={18} color="#ffffff" />
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </LinearGradient>
        </View>
      </View>

      <Animated.ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        onScroll={Platform.OS === 'web' ? handleWebScroll : scrollHandler}
        scrollEventThrottle={16}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        <View style={styles.bannerSection}>
          <FlatList
            ref={flatListRef}
            data={banners}
            renderItem={renderBanner}
            keyExtractor={(item) => item.id}
            horizontal
            showsHorizontalScrollIndicator={false}
            snapToInterval={BANNER_WIDTH}
            decelerationRate="fast"
            onMomentumScrollEnd={(event) => {
              const index = Math.round(event.nativeEvent.contentOffset.x / BANNER_WIDTH);
              setCurrentBannerIndex(index);
            }}
            contentContainerStyle={styles.bannerContainer}
          />

          <View style={styles.bannerIndicators}>
            {banners.map((_, index) => (
              <View
                key={index}
                style={[
                  styles.bannerIndicator,
                  currentBannerIndex === index && styles.bannerIndicatorActive,
                ]}
              />
            ))}
          </View>
        </View>

        <View style={styles.statsSection}>
          <View style={styles.statsContainer}>
            <View style={styles.statItem}>
              <LinearGradient colors={['#10B981', '#059669']} style={styles.statIcon}>
                <Truck color="#ffffff" size={20} />
              </LinearGradient>
              <Text style={styles.statText}>{t('stats.pickup')}</Text>
            </View>
            <View style={styles.statItem}>
              <LinearGradient colors={['#3B82F6', '#2563EB']} style={styles.statIcon}>
                <Clock color="#ffffff" size={20} />
              </LinearGradient>
              <Text style={styles.statText}>{t('stats.service_24h')}</Text>
            </View>
            <View style={styles.statItem}>
              <LinearGradient colors={['#F59E0B', '#D97706']} style={styles.statIcon}>
                <Star color="#ffffff" size={20} />
              </LinearGradient>
              <Text style={styles.statText}>{t('stats.top_rated')}</Text>
            </View>
          </View>
        </View>

        <View style={styles.choicesSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>{t('choices.title')}</Text>
          </View>
          <View style={styles.choicesContainer}>
            {choicesData.map((choice) => (
              <TouchableOpacity
                key={choice.id}
                style={[styles.choiceItem, selectedChoice === choice.id && styles.choiceItemActive]}
                onPress={() => handleChoiceSelect(choice.id)}
              >
                <LinearGradient
                  colors={selectedChoice === choice.id ? [choice.color, `${choice.color}DD`] : ['#f3f4f6', '#e5e7eb']}
                  style={styles.choiceItemGradient}
                >
                  <View style={styles.choiceIconContainer}>
                    <Ionicons
                      name={choice.icon as any}
                      size={28}
                      color={selectedChoice === choice.id ? '#ffffff' : choice.color}
                    />
                  </View>
                  <View style={styles.choiceTextContainer}>
                    <Text style={[styles.choiceText, selectedChoice === choice.id && styles.choiceTextActive]}>
                      {t(`choices.${choice.id}`)}
                    </Text>
                    <Text style={[styles.choiceDescription, selectedChoice === choice.id && styles.choiceDescriptionActive]}>
                      {t(`choices.${choice.id}_desc`)}
                    </Text>
                  </View>
                  {selectedChoice === choice.id && (
                    <Ionicons name="checkmark-circle" size={24} color="#ffffff" style={styles.choiceCheckmark} />
                  )}
                </LinearGradient>
              </TouchableOpacity>
            ))}
          </View>
          {selectedChoice && (
            <View style={styles.selectedChoiceIndicator}>
              <Ionicons name="checkmark-circle" size={16} color="#10B981" />
              <Text style={styles.selectedChoiceText}>
                {t(`choices.${selectedChoice}`)} {t('choices.selected')}
              </Text>
            </View>
          )}
        </View>

      </Animated.ScrollView>

      {/* Language Selector Modal */}
      <LanguageSelector
        visible={showLanguageSelector}
        onClose={() => setShowLanguageSelector(false)}
      />

      {/* Items List Modal */}
      <Modal
        visible={showItemsListModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowItemsListModal(false)}
      >
        <View style={styles.modalOverlay}>
          <TouchableOpacity 
            style={styles.modalBackdrop} 
            activeOpacity={1} 
            onPress={() => setShowItemsListModal(false)}
          />
          <View style={styles.itemsListModalContainer}>
            <LinearGradient
              colors={['#ffffff', '#f8fafc']}
              style={styles.itemsListModalContent}
            >
              <View style={styles.modalHeader}>
                <View>
                  <Text style={styles.modalTitle}>{t('services.title')}</Text>
                  <Text style={styles.modalSubtitle}>
                    {selectedChoice && t(`choices.${selectedChoice}`)}
                  </Text>
                </View>
                <TouchableOpacity
                  style={styles.modalCloseButton}
                  onPress={() => setShowItemsListModal(false)}
                >
                  <Ionicons name="close" size={24} color="#6B7280" />
                </TouchableOpacity>
              </View>

              <FlatList
                data={loading ? [] : filteredItems}
                renderItem={renderServiceItem}
                keyExtractor={(item) => item.id.toString()}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 20, paddingTop: 10 }}
                refreshing={refreshing}
                onRefresh={onRefresh}
                ListEmptyComponent={
                  loading ? (
                    <View style={{ padding: 40, alignItems: 'center' }}>
                      <Text style={{ color: '#9CA3AF', fontSize: 16 }}>{t('common.loading')}</Text>
                    </View>
                  ) : (
                    <View style={{ padding: 40, alignItems: 'center' }}>
                      <Ionicons name="shirt-outline" size={48} color="#9CA3AF" />
                      <Text style={{ color: '#9CA3AF', fontSize: 16, marginTop: 12 }}>
                        No items available
                      </Text>
                    </View>
                  )
                }
              />
            </LinearGradient>
            
            {/* Floating Cart Button in Items List Modal */}
            {itemCount > 0 && (
              <TouchableOpacity
                style={styles.floatingCartButton}
                onPress={() => {
                  setShowItemsListModal(false);
                  setTimeout(() => router.push('/(tabs)/cart'), 300);
                }}
                activeOpacity={0.9}
              >
                <LinearGradient
                  colors={['#10B981', '#059669']}
                  style={styles.floatingCartGradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                >
                  <ShoppingCart color="#ffffff" size={24} />
                  <Animated.View style={[styles.floatingCartBadge, cartBadgeStyle]}>
                    <Text style={styles.floatingCartBadgeText}>{itemCount}</Text>
                  </Animated.View>
                </LinearGradient>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </Modal>

      {/* Service Item Detail Modal */}
      <Modal
        visible={showItemModal}
        transparent={true}
        animationType="slide"
        onRequestClose={handleCloseItemModal}
      >
        <View style={styles.modalOverlay}>
          <TouchableOpacity 
            style={styles.modalBackdrop} 
            activeOpacity={1} 
            onPress={handleCloseItemModal}
          />
          <View style={styles.modalContainer}>
            <LinearGradient
              colors={['#ffffff', '#f8fafc']}
              style={styles.modalContent}
            >
              {!selectedItem ? (
                <View style={{ padding: 40, alignItems: 'center' }}>
                  <Text style={{ fontSize: 18, color: '#6B7280' }}>Loading...</Text>
                </View>
              ) : (
                <>
                  <View style={styles.modalHeader}>
                    <View style={styles.modalIconContainer}>
                      <LinearGradient colors={['#10B981', '#3B82F6']} style={styles.modalIcon}>
                        <Ionicons name="shirt" size={32} color="#ffffff" />
                      </LinearGradient>
                    </View>
                    <TouchableOpacity
                      style={styles.modalCloseButton}
                      onPress={handleCloseItemModal}
                    >
                      <Ionicons name="close" size={24} color="#6B7280" />
                    </TouchableOpacity>
                  </View>

                  <View style={styles.modalBody}>
                    <View style={styles.modalTitleSection}>
                      <Text style={styles.modalTitle}>{selectedItem.name}</Text>
                      <View style={styles.modalBadge}>
                        <Text style={styles.modalBadgeText}>{selectedItem.category}</Text>
                      </View>
                    </View>

                    <Text style={styles.modalDescription}>{selectedItem.description}</Text>

                    <View style={styles.modalDetailsGrid}>
                      <View style={styles.modalDetailCard}>
                        <Clock color="#10B981" size={20} />
                        <Text style={styles.modalDetailLabel}>{t('common.time')}</Text>
                        <Text style={styles.modalDetailValue}>{selectedItem.estimated_time}</Text>
                      </View>
                      <View style={styles.modalDetailCard}>
                        <Star color="#F59E0B" size={20} fill="#F59E0B" />
                        <Text style={styles.modalDetailLabel}>{t('common.rating')}</Text>
                        <Text style={styles.modalDetailValue}>4.9</Text>
                      </View>
                    </View>

                    <View style={styles.modalPriceSection}>
                      <View>
                        <Text style={styles.modalPriceLabel}>{t('common.price')}</Text>
                        <Text style={styles.modalPrice}>ETB {selectedItem.price.toFixed(2)}</Text>
                        <Text style={styles.modalPriceSub}>{t('cart.per_item')}</Text>
                      </View>
                    </View>
                  </View>

                  <View style={styles.modalFooter}>
                    <TouchableOpacity
                      style={styles.modalAddButton}
                      onPress={handleAddToCartFromModal}
                      activeOpacity={0.8}
                    >
                      <LinearGradient
                        colors={['#10B981', '#059669']}
                        style={styles.modalAddButtonGradient}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                      >
                        <Plus color="#ffffff" size={24} />
                        <Text style={styles.modalAddButtonText}>{t('cart.add')}</Text>
                      </LinearGradient>
                    </TouchableOpacity>
                  </View>
                </>
              )}
            </LinearGradient>
            
            {/* Floating Cart Button in Item Detail Modal */}
            {itemCount > 0 && (
              <TouchableOpacity
                style={styles.floatingCartButton}
                onPress={() => {
                  handleCloseItemModal();
                  setTimeout(() => router.push('/(tabs)/cart'), 300);
                }}
                activeOpacity={0.9}
              >
                <LinearGradient
                  colors={['#10B981', '#059669']}
                  style={styles.floatingCartGradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                >
                  <ShoppingCart color="#ffffff" size={24} />
                  <Animated.View style={[styles.floatingCartBadge, cartBadgeStyle]}>
                    <Text style={styles.floatingCartBadgeText}>{itemCount}</Text>
                  </Animated.View>
                </LinearGradient>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
    paddingTop: Platform.OS === 'ios' ? 44 : 0, // Only top padding for status bar on iOS
  },
  header: {
    zIndex: 10,
    overflow: 'hidden', // Allow decorative elements to be cut off
  },
  headerGradient: {
    paddingTop: 20,
    paddingBottom: 24,
    paddingHorizontal: 20,
    position: 'relative',
  },
  decorativeCircle1: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    top: -100,
    right: -50,
  },
  decorativeCircle2: {
    position: 'absolute',
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    bottom: -75,
    left: -30,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    zIndex: 1,
  },
  headerLeft: {
    flex: 1,
  },
  greeting: {
    color: 'rgba(255, 255, 255, 0.9)',
    fontSize: 14,
    fontWeight: '500',
    letterSpacing: 0.3,
  },
  username: {
    color: '#ffffff',
    fontSize: 26,
    fontWeight: 'bold',
    marginTop: 4,
    letterSpacing: 0.5,
  },
  userBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(245, 158, 11, 0.2)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
    marginTop: 8,
    gap: 4,
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.3)',
  },
  userBadgeText: {
    color: '#FCD34D',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 12,
  },
  headerLanguageButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 20,
    marginLeft: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  headerLanguageText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#ffffff',
    marginLeft: 4,
  },
  notificationContainer: {
    position: 'relative',
  },
  badge: {
    position: 'absolute',
    top: -6,
    right: -6,
    backgroundColor: '#EF4444',
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#ffffff',
  },
  badgeText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  scrollView: {
    flex: 1,
  },
  bannerSection: {
    marginTop: 16,
    marginBottom: 24,
  },
  bannerContainer: {
    paddingLeft: 16,
  },
  bannerItem: {
    marginRight: 16,
    borderRadius: 20,
    overflow: 'hidden',
  },
  bannerGradient: {
    height: 160,
    borderRadius: 20,
  },
  bannerContent: {
    flex: 1,
    flexDirection: 'row',
    padding: 20,
  },
  bannerText: {
    flex: 1,
    justifyContent: 'center',
  },
  bannerTitle: {
    color: '#ffffff',
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  bannerSubtitle: {
    color: 'rgba(255, 255, 255, 0.9)',
    fontSize: 14,
    marginBottom: 12,
  },
  bannerButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    alignSelf: 'flex-start',
  },
  bannerButtonText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '600',
  },
  bannerImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
    marginLeft: 16,
  },
  bannerIndicators: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 16,
  },
  bannerIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#D1D5DB',
    marginHorizontal: 4,
  },
  bannerIndicatorActive: {
    backgroundColor: '#10B981',
    width: 24,
  },
  statsSection: {
    marginBottom: 24,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 16,
  },
  statItem: {
    alignItems: 'center',
  },
  statIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  statText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#374151',
  },
  choicesSection: {
    marginBottom: 24,
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 16,
  },
  choicesContainer: {
    flexDirection: 'column',
    gap: 12,
  },
  choiceItem: {
    width: '100%',
    height: 90,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  choiceItemActive: {
    shadowColor: '#3B82F6',
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  choiceItemGradient: {
    flex: 1,
    flexDirection: 'row',
    padding: 16,
    alignItems: 'center',
  },
  choiceIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  choiceTextContainer: {
    flex: 1,
  },
  choiceText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#374151',
    marginBottom: 4,
  },
  choiceTextActive: {
    color: '#ffffff',
  },
  choiceDescription: {
    fontSize: 13,
    color: '#6B7280',
    lineHeight: 18,
  },
  choiceDescriptionActive: {
    color: 'rgba(255, 255, 255, 0.9)',
  },
  choiceCheckmark: {
    marginLeft: 8,
  },
  selectedChoiceIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginTop: 12,
    marginHorizontal: 16,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  selectedChoiceText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#065F46',
    marginLeft: 6,
  },
  servicesSection: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    paddingHorizontal: 16,
  },
  languageButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0f9ff',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#3b82f6',
  },
  languageButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#3b82f6',
    marginLeft: 4,
  },
  sectionLink: {
    color: '#10B981',
    fontSize: 14,
    fontWeight: '600',
  },
  serviceRow: {
    justifyContent: 'space-between',
  },
  serviceCard: {
    width: '100%',
    marginBottom: 12,
    borderRadius: 16,
    overflow: 'visible',
    position: 'relative',
  },
  serviceGradient: {
    flexDirection: 'row',
    padding: 16,
    paddingRight: 60,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    alignItems: 'center',
  },
  serviceHeader: {
    flexDirection: 'column',
    alignItems: 'center',
    marginRight: 12,
  },
  serviceIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    overflow: 'hidden',
  },
  serviceContent: {
    flex: 1,
    marginRight: 12,
  },
  serviceTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  serviceIcon: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  serviceBadge: {
    backgroundColor: '#F3F4F6',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 12,
  },
  serviceBadgeText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#6B7280',
  },
  serviceName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#111827',
    flex: 1,
    marginRight: 8,
  },
  serviceDescription: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 6,
    lineHeight: 16,
  },
  serviceDetails: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  serviceDetailItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  serviceDetailText: {
    fontSize: 11,
    color: '#6B7280',
    marginLeft: 4,
    fontWeight: '500',
  },
  servicePriceContainer: {
    flexDirection: 'column',
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  servicePrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#10B981',
    textAlign: 'right',
  },
  addButtonContainer: {
    position: 'absolute',
    right: 12,
    top: '50%',
    marginTop: -20,
    width: 40,
    height: 40,
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  addButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    overflow: 'hidden',
  },
  addButtonGradient: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchContainer: {
    paddingHorizontal: 10,
    paddingVertical: 16,
    backgroundColor: '#f8fafc',
  },
  searchWrapper: {
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  searchGradientBorder: {
    borderRadius: 20,
    padding: 2,
  },
  searchInner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 2,
    gap: 12,
  },
  searchIconContainer: {
    width: 10,
    height: 10,
    borderRadius: 6,
    backgroundColor: '#F0FDF4',
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#111827',
    fontWeight: '500',
  },
  searchFilterButton: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  filterButtonGradient: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  noChoiceSelectedSection: {
    paddingHorizontal: 20,
    paddingVertical: 40,
    alignItems: 'center',
  },
  noChoiceContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    paddingHorizontal: 40,
    backgroundColor: '#f9fafb',
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#e5e7eb',
    borderStyle: 'dashed',
  },
  noChoiceTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#374151',
    marginTop: 16,
    marginBottom: 8,
    textAlign: 'center',
  },
  noChoiceSubtitle: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
    lineHeight: 20,
    maxWidth: 280,
  },
  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalBackdrop: {
    flex: 1,
  },
  modalContainer: {
    maxHeight: '80%',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    overflow: 'hidden',
  },
  modalContent: {
    paddingBottom: Platform.OS === 'ios' ? 34 : 20,
  },
  itemsListModalContainer: {
    height: '90%',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    overflow: 'hidden',
  },
  itemsListModalContent: {
    flex: 1,
    paddingBottom: Platform.OS === 'ios' ? 34 : 20,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
  },
  modalIconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    overflow: 'hidden',
  },
  modalIcon: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalCloseButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#f3f4f6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalBody: {
    paddingHorizontal: 20,
  },
  modalTitleSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
    flex: 1,
    marginRight: 12,
  },
  modalSubtitle: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 4,
  },
  itemsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginTop: 16,
  },
  gridItem: {
    width: '48%',
    marginBottom: 12,
  },
  modalBadge: {
    backgroundColor: '#E0F2FE',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  modalBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#0369A1',
  },
  modalDescription: {
    fontSize: 16,
    color: '#6B7280',
    lineHeight: 24,
    marginBottom: 24,
  },
  modalDetailsGrid: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  modalDetailCard: {
    flex: 1,
    backgroundColor: '#f9fafb',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  modalDetailLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 8,
    marginBottom: 4,
  },
  modalDetailValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#111827',
  },
  modalPriceSection: {
    backgroundColor: '#F0FDF4',
    padding: 20,
    borderRadius: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#BBF7D0',
  },
  modalPriceLabel: {
    fontSize: 14,
    color: '#15803D',
    marginBottom: 4,
  },
  modalPrice: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#15803D',
  },
  modalPriceSub: {
    fontSize: 14,
    color: '#16A34A',
    marginTop: 2,
  },
  modalFooter: {
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  modalAddButton: {
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  modalAddButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    gap: 8,
  },
  modalAddButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  floatingCartButton: {
    position: 'absolute',
    bottom: 30,
    right: 20,
    width: 64,
    height: 64,
    borderRadius: 32,
    overflow: 'hidden',
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 10,
    zIndex: 1000,
  },
  floatingCartGradient: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  floatingCartBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: '#EF4444',
    borderRadius: 12,
    minWidth: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#ffffff',
  },
  floatingCartBadgeText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: 'bold',
  },
});

export default HomeScreen;