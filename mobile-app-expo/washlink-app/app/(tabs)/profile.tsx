import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { router } from 'expo-router';
import { User, Phone, Mail, MapPin, Settings, CircleHelp as HelpCircle, Shield, LogOut, ChevronRight, Bell, CreditCard, Star, Gift, Calendar, Package, Award } from 'lucide-react-native';
import Animated, { 
  FadeInRight,
  useSharedValue,
  useAnimatedStyle,
  withSpring
} from 'react-native-reanimated';
import { useAuth } from '@/context/AuthContext';
import { apiService, Order } from '@/services/api';

const ProfileScreen: React.FC = () => {
  const { user, logout } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [stats, setStats] = useState({
    totalOrders: 0,
    completedOrders: 0,
    totalSpent: 0,
    memberSince: '',
  });

  const buttonScale = useSharedValue(1);

  useEffect(() => {
    loadUserStats();
  }, []);

  const loadUserStats = async () => {
    try {
      const response = await apiService.getMyOrders();
      if (response.data) {
        const orderData = response.data;
        setOrders(orderData);
        
        const totalOrders = orderData.length;
        const completedOrders = orderData.filter(order => order.status === 'completed').length;
        const totalSpent = orderData.reduce((sum, order) => sum + order.total_amount, 0);
        const memberSince = user ? new Date(user?.id ? '2024-01-01' : new Date()).toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'long'
        }) : '';

        setStats({
          totalOrders,
          completedOrders,
          totalSpent,
          memberSince,
        });
      }
    } catch (error) {
      console.error('Failed to load user stats:', error);
    }
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Logout', 
          style: 'destructive',
          onPress: async () => {
            await logout();
            router.replace('/login');
          }
        }
      ]
    );
  };

  const handleContactSupport = () => {
    Alert.alert(
      'Contact Support',
      'How would you like to contact us?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Call', 
          onPress: () => Linking.openURL('tel:+251900123456')
        },
        { 
          text: 'Email', 
          onPress: () => Linking.openURL('mailto:support@washlink.com')
        }
      ]
    );
  };

  const animatedButtonStyle = useAnimatedStyle(() => {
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

  const menuItems = [
    {
      title: 'Account Settings',
      icon: Settings,
      color: '#6B7280',
      onPress: () => Alert.alert('Coming Soon', 'Account settings will be available in a future update.'),
    },
    {
      title: 'Notifications',
      icon: Bell,
      color: '#F59E0B',
      onPress: () => Alert.alert('Coming Soon', 'Notification settings will be available in a future update.'),
    },
    {
      title: 'Payment Methods',
      icon: CreditCard,
      color: '#10B981',
      onPress: () => Alert.alert('Coming Soon', 'Payment methods will be available in a future update.'),
    },
    {
      title: 'Addresses',
      icon: MapPin,
      color: '#3B82F6',
      onPress: () => Alert.alert('Coming Soon', 'Address management will be available in a future update.'),
    },
    {
      title: 'Help & Support',
      icon: HelpCircle,
      color: '#8B5CF6',
      onPress: handleContactSupport,
    },
    {
      title: 'Privacy Policy',
      icon: Shield,
      color: '#EF4444',
      onPress: () => Alert.alert('Privacy Policy', 'Privacy policy details will be displayed here.'),
    },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" backgroundColor="#10B981" />
      
      {/* Header */}
      <LinearGradient
        colors={['#10B981', '#3B82F6']}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <View style={styles.profileSection}>
            <View style={styles.avatarContainer}>
              <LinearGradient
                colors={['#ffffff', '#f0f9ff']}
                style={styles.avatar}
              >
                <User color="#10B981" size={40} />
              </LinearGradient>
            </View>
            <View style={styles.userInfo}>
              <Text style={styles.userName}>{user?.full_name || 'User'}</Text>
              <Text style={styles.userEmail}>{user?.email || user?.phone || 'user@washlink.com'}</Text>
              <View style={styles.memberSince}>
                <Calendar color="rgba(255,255,255,0.8)" size={14} />
                <Text style={styles.memberSinceText}>
                  Member since {stats.memberSince || 'January 2024'}
                </Text>
              </View>
            </View>
          </View>
        </View>
      </LinearGradient>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Stats Cards */}
        <View style={styles.statsSection}>
          <Animated.View 
            entering={FadeInRight.delay(100)}
            style={styles.statsGrid}
          >
            <View style={styles.statCard}>
              <LinearGradient
                colors={['#10B981', '#059669']}
                style={styles.statGradient}
              >
                <Package color="#ffffff" size={24} />
                <Text style={styles.statValue}>{stats.totalOrders}</Text>
                <Text style={styles.statLabel}>Total Orders</Text>
              </LinearGradient>
            </View>
            
            <View style={styles.statCard}>
              <LinearGradient
                colors={['#3B82F6', '#2563EB']}
                style={styles.statGradient}
              >
                <Award color="#ffffff" size={24} />
                <Text style={styles.statValue}>{stats.completedOrders}</Text>
                <Text style={styles.statLabel}>Completed</Text>
              </LinearGradient>
            </View>
          </Animated.View>

          <Animated.View 
            entering={FadeInRight.delay(200)}
            style={styles.totalSpentCard}
          >
            <LinearGradient
              colors={['#8B5CF6', '#7C3AED']}
              style={styles.totalSpentGradient}
            >
              <View style={styles.totalSpentContent}>
                <Star color="#ffffff" size={28} />
                <View style={styles.totalSpentText}>
                  <Text style={styles.totalSpentValue}>
                    ETB {stats.totalSpent.toFixed(2)}
                  </Text>
                  <Text style={styles.totalSpentLabel}>Total Spent</Text>
                </View>
                <Gift color="#ffffff" size={24} />
              </View>
            </LinearGradient>
          </Animated.View>
        </View>

        {/* Menu Items */}
        <View style={styles.menuSection}>
          <Text style={styles.sectionTitle}>Account</Text>
          
          {menuItems.map((item, index) => (
            <Animated.View
              key={item.title}
              entering={FadeInRight.delay(300 + index * 50)}
            >
              <TouchableOpacity
                style={styles.menuItem}
                onPress={() => handleButtonPress(item.onPress)}
              >
                <LinearGradient
                  colors={['#ffffff', '#f8fafc']}
                  style={styles.menuItemGradient}
                >
                  <View style={styles.menuItemContent}>
                    <View style={[styles.menuIcon, { backgroundColor: `${item.color}15` }]}>
                      <item.icon color={item.color} size={20} />
                    </View>
                    <Text style={styles.menuItemText}>{item.title}</Text>
                    <ChevronRight color="#9CA3AF" size={20} />
                  </View>
                </LinearGradient>
              </TouchableOpacity>
            </Animated.View>
          ))}
        </View>

        {/* Quick Actions */}
        <View style={styles.actionsSection}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          
          <View style={styles.actionButtons}>
            <Animated.View 
              entering={FadeInRight.delay(600)}
              style={styles.actionButton}
            >
              <TouchableOpacity
                onPress={() => handleButtonPress(() => router.push('/(tabs)/orders'))}
              >
                <LinearGradient
                  colors={['#10B981', '#059669']}
                  style={styles.actionButtonGradient}
                >
                  <Package color="#ffffff" size={24} />
                  <Text style={styles.actionButtonText}>View Orders</Text>
                </LinearGradient>
              </TouchableOpacity>
            </Animated.View>

            <Animated.View 
              entering={FadeInRight.delay(650)}
              style={styles.actionButton}
            >
              <TouchableOpacity
                onPress={() => handleButtonPress(handleContactSupport)}
              >
                <LinearGradient
                  colors={['#3B82F6', '#2563EB']}
                  style={styles.actionButtonGradient}
                >
                  <Phone color="#ffffff" size={24} />
                  <Text style={styles.actionButtonText}>Contact Us</Text>
                </LinearGradient>
              </TouchableOpacity>
            </Animated.View>
          </View>
        </View>

        {/* Logout Button */}
        <Animated.View 
          entering={FadeInRight.delay(700)}
          style={[styles.logoutSection, animatedButtonStyle]}
        >
          <TouchableOpacity
            style={styles.logoutButton}
            onPress={() => handleButtonPress(handleLogout)}
          >
            <LinearGradient
              colors={['#FEF2F2', '#FECACA']}
              style={styles.logoutGradient}
            >
              <LogOut color="#EF4444" size={20} />
              <Text style={styles.logoutText}>Logout</Text>
            </LinearGradient>
          </TouchableOpacity>
        </Animated.View>

        {/* App Version */}
        <View style={styles.versionSection}>
          <Text style={styles.versionText}>WashLink v1.0.0</Text>
          <Text style={styles.versionSubtext}>Built with ❤️ in Ethiopia</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  header: {
    paddingVertical: 24,
    paddingHorizontal: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
  },
  headerContent: {
    alignItems: 'center',
  },
  profileSection: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
  },
  avatarContainer: {
    marginRight: 16,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 8,
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 4,
  },
  userEmail: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.8)',
    marginBottom: 8,
  },
  memberSince: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  memberSinceText: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    marginLeft: 6,
  },
  scrollView: {
    flex: 1,
  },
  statsSection: {
    padding: 16,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  statCard: {
    width: '48%',
    borderRadius: 20,
    overflow: 'hidden',
  },
  statGradient: {
    padding: 20,
    alignItems: 'center',
    borderRadius: 20,
  },
  statValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#ffffff',
    marginTop: 8,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.9)',
    fontWeight: '500',
  },
  totalSpentCard: {
    borderRadius: 20,
    overflow: 'hidden',
  },
  totalSpentGradient: {
    padding: 20,
    borderRadius: 20,
  },
  totalSpentContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  totalSpentText: {
    flex: 1,
    alignItems: 'center',
  },
  totalSpentValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  totalSpentLabel: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.9)',
    fontWeight: '500',
    marginTop: 4,
  },
  menuSection: {
    paddingHorizontal: 16,
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 16,
  },
  menuItem: {
    marginBottom: 12,
    borderRadius: 16,
    overflow: 'hidden',
  },
  menuItemGradient: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  menuItemContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  menuIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  menuItemText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#111827',
    flex: 1,
  },
  actionsSection: {
    paddingHorizontal: 16,
    marginBottom: 32,
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionButton: {
    width: '48%',
    borderRadius: 16,
    overflow: 'hidden',
  },
  actionButtonGradient: {
    padding: 20,
    alignItems: 'center',
    borderRadius: 16,
  },
  actionButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
    marginTop: 8,
  },
  logoutSection: {
    paddingHorizontal: 16,
    marginBottom: 32,
  },
  logoutButton: {
    borderRadius: 16,
    overflow: 'hidden',
  },
  logoutGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  logoutText: {
    color: '#EF4444',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  versionSection: {
    alignItems: 'center',
    paddingBottom: 32,
  },
  versionText: {
    fontSize: 14,
    color: '#9CA3AF',
    fontWeight: '500',
  },
  versionSubtext: {
    fontSize: 12,
    color: '#D1D5DB',
    marginTop: 4,
  },
});

export default ProfileScreen;