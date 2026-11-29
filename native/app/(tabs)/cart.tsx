import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { router } from 'expo-router';
import {
  ShoppingBag,
  Minus,
  Plus,
  Trash2,
  ShoppingCart,
  Sparkles,
  Package,
  Truck,
  Clock,
  Star,
  Shield,
  Zap
} from 'lucide-react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  Layout,
  FadeInRight,
  FadeOutLeft
} from 'react-native-reanimated';
import { useCart } from '@/context/CartContext';
import { useToast } from '@/context/ToastContext';
import { useLanguage } from '@/context/LanguageContext';

const { width } = Dimensions.get('window');

const CartScreen: React.FC = () => {
  const { items, total, itemCount, updateQuantity, removeItem, clearCart } = useCart();
  const { showToast } = useToast();
  const { t } = useLanguage();
  const [isClearing, setIsClearing] = useState(false);
  const [isDeliveryEnabled, setIsDeliveryEnabled] = useState(true);

  console.log('CartScreen: items:', items, 'itemCount:', itemCount, 'total:', total);

  const deliveryFee = isDeliveryEnabled ? 50.00 : 0;
  const finalTotal = total + deliveryFee;

  const buttonScale = useSharedValue(1);

  const handleCheckout = () => {
    console.log('Checkout button pressed, navigating to create-order');
    showToast(t('cart.proceed_checkout'), 'info');
    router.push({
      pathname: '/create-order',
      params: { delivery: isDeliveryEnabled.toString() }
    });
  };

  const handleClearCart = async () => {
    Alert.alert(
      t('cart.clear_cart'),
      t('cart.empty_subtitle'),
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: async () => {
            setIsClearing(true);
            await new Promise(resolve => setTimeout(resolve, 300));
            await clearCart();
            setIsClearing(false);
          }
        }
      ]
    );
  };

  const handleRemoveItem = (id: number, name: string) => {
    Alert.alert(
      t('cart.remove'),
      `${t('cart.remove')} ${name}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => removeItem(id)
        }
      ]
    );
  };

  const buttonAnimatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: buttonScale.value }],
    };
  });

  const handleButtonPress = (callback: () => void) => {
    buttonScale.value = withSpring(0.95, { duration: 100 }, () => {
      buttonScale.value = withSpring(1, { duration: 100 });
    });
    setTimeout(callback, 50);
  };

  // Empty Cart State
  if (itemCount === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar style="light" backgroundColor="#10B981" />

        {/* Header */}
        <LinearGradient
          colors={['#10B981', '#3B82F6']}
          style={styles.header}
        >
          <View style={styles.headerContent}>
            <ShoppingBag color="#ffffff" size={32} />
            <View style={styles.headerText}>
              <Text style={styles.headerTitle}>{t('cart.title')}</Text>
              <Text style={styles.headerSubtitle}>{t('cart.fresh_start')}</Text>
            </View>
          </View>
        </LinearGradient>

        {/* Empty State */}
        <View style={styles.emptyContainer}>
          <Animated.View
            entering={FadeInRight.delay(200)}
            style={styles.emptyContent}
          >
            <View style={styles.emptyIconContainer}>
              <LinearGradient
                colors={['#F3F4F6', '#E5E7EB']}
                style={styles.emptyIconBackground}
              >
                <ShoppingCart color="#9CA3AF" size={64} />
              </LinearGradient>
            </View>

            <Text style={styles.emptyTitle}>{t('cart.empty_title')}</Text>
            <Text style={styles.emptySubtitle}>
              {t('cart.empty_subtitle')}
            </Text>

            {/* Feature Highlights */}
            <View style={styles.featuresGrid}>
              <View style={styles.featureItem}>
                <Truck color="#10B981" size={20} />
                <Text style={styles.featureText}>{t('features.free_pickup')}</Text>
              </View>
              <View style={styles.featureItem}>
                <Clock color="#3B82F6" size={20} />
                <Text style={styles.featureText}>{t('features.quick_turnaround')}</Text>
              </View>
              <View style={styles.featureItem}>
                <Shield color="#10B981" size={20} />
                <Text style={styles.featureText}>{t('features.quality_guarantee')}</Text>
              </View>
              <View style={styles.featureItem}>
                <Star color="#3B82F6" size={20} />
                <Text style={styles.featureText}>{t('features.premium_care')}</Text>
              </View>
            </View>

            <Animated.View style={buttonAnimatedStyle}>
              <TouchableOpacity
                style={styles.browseButton}
                onPress={() => handleButtonPress(() => router.push('/(tabs)'))}
              >
                <LinearGradient
                  colors={['#10B981', '#3B82F6']}
                  style={styles.browseButtonGradient}
                >
                  <Sparkles color="#ffffff" size={20} />
                  <Text style={styles.browseButtonText}>{t('cart.browse_services')}</Text>
                </LinearGradient>
              </TouchableOpacity>
            </Animated.View>
          </Animated.View>
        </View>
      </SafeAreaView>
    );
  }

  // Cart with Items
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" backgroundColor="#10B981" />

      {/* Header */}
      <LinearGradient
        colors={['#10B981', '#3B82F6']}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <ShoppingBag color="#ffffff" size={32} />
          <View style={styles.headerText}>
            <Text style={styles.headerTitle}>{t('cart.title')}</Text>
            <Text style={styles.headerSubtitle}>{t('cart.review_services')}</Text>
          </View>
          <View style={styles.itemCountBadge}>
            <Text style={styles.itemCountText}>{itemCount} {t('cart.items')}</Text>
          </View>
        </View>
      </LinearGradient>

      {/* Cart Items */}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {items.map((item, index) => (
          <Animated.View
            key={`${item.id}-${item.selectedService}`}
            entering={FadeInRight.delay(index * 100)}
            exiting={FadeOutLeft}
            layout={Layout.springify()}
            style={styles.cartItem}
          >
            <LinearGradient
              colors={['#ffffff', '#f8fafc']}
              style={styles.cartItemGradient}
            >
              <View style={styles.cartItemContent}>
                {/* Item Icon */}
                <View style={styles.itemIconContainer}>
                  <LinearGradient
                    colors={['#10B981', '#3B82F6']}
                    style={styles.itemIcon}
                  >
                    <Package color="#ffffff" size={24} />
                  </LinearGradient>
                </View>

                {/* Item Details */}
                <View style={styles.itemDetails}>
                  <View style={styles.itemHeader}>
                    <View style={styles.itemInfo}>
                      <Text style={styles.itemName}>{item.name}</Text>
                      <View style={styles.serviceBadge}>
                        <Text style={styles.serviceBadgeText}>
                          {item.selectedService || 'Standard'}
                        </Text>
                      </View>
                    </View>
                    <TouchableOpacity
                      style={styles.removeButton}
                      onPress={() => handleRemoveItem(item.id, item.name)}
                    >
                      <Trash2 color="#EF4444" size={20} />
                    </TouchableOpacity>
                  </View>

                  <View style={styles.itemFooter}>
                    <View style={styles.priceContainer}>
                      <Text style={styles.itemPrice}>
                        ETB {(item.price * item.quantity).toFixed(2)}
                      </Text>
                      <Text style={styles.unitPrice}>
                        ETB {item.price.toFixed(2)} {t('cart.per_item')}
                      </Text>
                    </View>

                    {/* Quantity Controls */}
                    <View style={styles.quantityControls}>
                      <TouchableOpacity
                        style={styles.quantityButton}
                        onPress={() => updateQuantity(item.id, item.quantity - 1)}
                      >
                        <Minus color="#6B7280" size={16} />
                      </TouchableOpacity>
                      <Text style={styles.quantityText}>{item.quantity}</Text>
                      <TouchableOpacity
                        style={styles.quantityButton}
                        onPress={() => updateQuantity(item.id, item.quantity + 1)}
                      >
                        <Plus color="#6B7280" size={16} />
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              </View>
            </LinearGradient>
          </Animated.View>
        ))}

        {/* Delivery Option Toggle */}
        <Animated.View
          entering={FadeInRight.delay(items.length * 100 + 100)}
          style={styles.deliveryCard}
        >
          <TouchableOpacity
            activeOpacity={0.9}
            onPress={() => setIsDeliveryEnabled(!isDeliveryEnabled)}
          >
            <LinearGradient
              colors={isDeliveryEnabled ? ['#10B981', '#059669'] : ['#f1f5f9', '#e2e8f0']}
              style={styles.deliveryGradient}
            >
              <View style={styles.deliveryContent}>
                <View style={styles.deliveryIconContainer}>
                  <Truck color={isDeliveryEnabled ? '#ffffff' : '#64748b'} size={24} />
                </View>
                <View style={styles.deliveryTextContainer}>
                  <Text style={[styles.deliveryTitle, !isDeliveryEnabled && styles.textDark]}>
                    {t('cart.delivery_service')}
                  </Text>
                  <Text style={[styles.deliverySubtitle, !isDeliveryEnabled && styles.textDarkSecondary]}>
                    {isDeliveryEnabled
                      ? t('cart.delivery_subtitle_on')
                      : t('cart.delivery_subtitle_off')}
                  </Text>
                </View>
                <View style={[styles.checkbox, isDeliveryEnabled && styles.checkboxChecked]}>
                  {isDeliveryEnabled && <Sparkles color="#ffffff" size={16} />}
                </View>
              </View>
            </LinearGradient>
          </TouchableOpacity>
        </Animated.View>


        {/* Order Summary */}
        <Animated.View
          entering={FadeInRight.delay(items.length * 100 + 200)}
          style={styles.summaryCard}
        >
          <LinearGradient
            colors={['#ffffff', '#f8fafc']}
            style={styles.summaryGradient}
          >
            <Text style={styles.summaryTitle}>{t('cart.order_summary')}</Text>
            <View style={styles.summaryContent}>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>
                  {t('cart.subtotal')} ({itemCount} {t('cart.items')})
                </Text>
                <Text style={styles.summaryValue}>ETB {total.toFixed(2)}</Text>
              </View>

              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>{t('cart.delivery_fee')}</Text>
                <Text style={styles.summaryValue}>
                  {isDeliveryEnabled ? `ETB ${deliveryFee.toFixed(2)}` : 'ETB 0.00'}
                </Text>
              </View>

              <View style={styles.summaryDivider} />
              <View style={styles.summaryRow}>
                <Text style={styles.totalLabel}>{t('cart.total')}</Text>
                <Text style={styles.totalValue}>ETB {finalTotal.toFixed(2)}</Text>
              </View>
            </View>
          </LinearGradient>
        </Animated.View>

        {/* Action Buttons */}
        <View style={styles.actionButtons}>
          <TouchableOpacity
            style={styles.continueButton}
            onPress={() => handleButtonPress(() => router.push('/(tabs)'))}
          >
            <Text style={styles.continueButtonText}>{t('cart.continue_shopping')}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.clearButton}
            onPress={handleClearCart}
            disabled={isClearing}
          >
            <Text style={styles.clearButtonText}>
              {isClearing ? t('cart.clearing') : t('cart.clear_cart')}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Checkout Footer */}
      <View style={styles.checkoutFooter}>
        <LinearGradient
          colors={['rgba(255,255,255,0.95)', 'rgba(255,255,255,0.98)']}
          style={styles.checkoutGradient}
        >
          <View style={styles.checkoutContent}>
            <View style={styles.totalContainer}>
              <Text style={styles.totalText}>{t('cart.total')}</Text>
              <Text style={styles.totalAmount}>ETB {finalTotal.toFixed(2)}</Text>
            </View>
            <Animated.View style={buttonAnimatedStyle}>
              <TouchableOpacity
                style={styles.checkoutButton}
                onPress={() => handleButtonPress(handleCheckout)}
              >
                <LinearGradient
                  colors={['#10B981', '#3B82F6']}
                  style={styles.checkoutButtonGradient}
                >
                  <Zap color="#ffffff" size={20} />
                  <Text style={styles.checkoutButtonText}>{t('cart.proceed_checkout')}</Text>
                </LinearGradient>
              </TouchableOpacity>
            </Animated.View>
          </View>
        </LinearGradient>
      </View>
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
  itemCountBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  itemCountText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '600',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  emptyContent: {
    alignItems: 'center',
    maxWidth: 320,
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
    marginBottom: 32,
  },
  featuresGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: 32,
  },
  featureItem: {
    width: '48%',
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  featureText: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '500',
    marginLeft: 8,
  },
  browseButton: {
    width: width - 48,
    borderRadius: 50,
    overflow: 'hidden',
  },
  browseButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 32,
  },
  browseButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 140,
  },
  cartItem: {
    marginBottom: 16,
    borderRadius: 20,
    overflow: 'hidden',
  },
  cartItemGradient: {
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  cartItemContent: {
    flexDirection: 'row',
    padding: 16,
  },
  itemIconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    overflow: 'hidden',
    marginRight: 16,
  },
  itemIcon: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  itemDetails: {
    flex: 1,
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 4,
  },
  serviceBadge: {
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  serviceBadgeText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#6B7280',
  },
  removeButton: {
    padding: 8,
  },
  itemFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  priceContainer: {
    flex: 1,
  },
  itemPrice: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#10B981',
  },
  unitPrice: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
  },
  quantityControls: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    borderRadius: 20,
    paddingHorizontal: 4,
    paddingVertical: 4,
  },
  quantityButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#ffffff',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  quantityText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#111827',
    marginHorizontal: 16,
    minWidth: 24,
    textAlign: 'center',
  },
  deliveryCard: {
    marginTop: 8,
    marginBottom: 16,
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  deliveryGradient: {
    padding: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  deliveryContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  deliveryIconContainer: {
    marginRight: 16,
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  deliveryTextContainer: {
    flex: 1,
  },
  deliveryTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  deliverySubtitle: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.9)',
    marginTop: 2,
  },
  textDark: {
    color: '#1e293b',
  },
  textDarkSecondary: {
    color: '#64748b',
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxChecked: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderColor: '#ffffff',
  },
  summaryCard: {
    marginTop: 8,
    marginBottom: 24,
    borderRadius: 20,
    overflow: 'hidden',
  },
  summaryGradient: {
    padding: 20,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  summaryTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 16,
  },
  summaryContent: {
    gap: 12,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  summaryLabel: {
    fontSize: 14,
    color: '#6B7280',
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  summaryDivider: {
    height: 1,
    backgroundColor: '#E5E7EB',
    marginVertical: 4,
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#111827',
  },
  totalValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#10B981',
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  continueButton: {
    flex: 1,
    backgroundColor: '#F3F4F6',
    borderRadius: 50,
    paddingVertical: 12,
    alignItems: 'center',
  },
  continueButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
  },
  clearButton: {
    flex: 1,
    backgroundColor: '#FEF2F2',
    borderRadius: 50,
    paddingVertical: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  clearButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#EF4444',
  },
  checkoutFooter: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    zIndex: 10,
  },
  checkoutGradient: {
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  checkoutContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  totalContainer: {
    flex: 1,
  },
  totalText: {
    fontSize: 14,
    color: '#6B7280',
  },
  totalAmount: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
  },
  checkoutButton: {
    borderRadius: 50,
    overflow: 'hidden',
  },
  checkoutButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 24,
  },
  checkoutButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
});

export default CartScreen;