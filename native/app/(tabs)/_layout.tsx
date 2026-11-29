import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { View, Text } from 'react-native';
import React from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { useCart } from '@/context/CartContext';

export default function TabLayout() {
  const { t } = useLanguage();
  const { itemCount } = useCart();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: '#ffffff',
          borderTopWidth: 1,
          borderTopColor: '#e5e7eb',
          height: 96,
          paddingBottom: 28,
          paddingTop: 8,
          elevation: 0,
          shadowOpacity: 0,
        },
        tabBarActiveTintColor: '#10B981',
        tabBarInactiveTintColor: '#9CA3AF',
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
          marginTop: 4,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: t('nav.home'),
          tabBarIcon: ({ color, size, focused }) => (
            <View style={{
              backgroundColor: focused ? '#10B981' : 'transparent',
              padding: focused ? 8 : 0,
              borderRadius: 12,
              width: focused ? 40 : 24,
              height: focused ? 32 : 24,
              justifyContent: 'center',
              alignItems: 'center',
            }}>
              <Ionicons name="home" size={focused ? 20 : size} color={focused ? '#ffffff' : color} />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="cart"
        options={{
          title: t('nav.cart'),
          tabBarIcon: ({ color, size, focused }) => (
            <View style={{
              backgroundColor: focused ? '#10B981' : 'transparent',
              padding: focused ? 8 : 0,
              borderRadius: 12,
              width: focused ? 40 : 24,
              height: focused ? 32 : 24,
              justifyContent: 'center',
              alignItems: 'center',
            }}>
              <Ionicons name="basket" size={focused ? 20 : size} color={focused ? '#ffffff' : color} />
              {itemCount > 0 && (
                <View style={{
                  position: 'absolute',
                  top: focused ? -2 : -8,
                  right: focused ? -4 : -10,
                  backgroundColor: '#EF4444',
                  borderRadius: 10,
                  minWidth: 18,
                  height: 18,
                  justifyContent: 'center',
                  alignItems: 'center',
                  borderWidth: 2,
                  borderColor: '#ffffff',
                  paddingHorizontal: 4,
                }}>
                  <Text style={{ color: '#ffffff', fontSize: 10, fontWeight: 'bold' }}>{itemCount}</Text>
                </View>
              )}
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="orders"
        options={{
          title: t('nav.orders'),
          tabBarIcon: ({ color, size, focused }) => (
            <View style={{
              backgroundColor: focused ? '#10B981' : 'transparent',
              padding: focused ? 8 : 0,
              borderRadius: 12,
              width: focused ? 30 : 24,
              height: focused ? 32 : 24,
              justifyContent: 'center',
              alignItems: 'center',
            }}>
              <Ionicons name="receipt" size={focused ? 20 : size} color={focused ? '#ffffff' : color} />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="chat"
        options={{
          title: t('nav.support') || 'Support',
          tabBarIcon: ({ color, size, focused }) => (
            <View style={{
              backgroundColor: focused ? '#10B981' : 'transparent',
              padding: focused ? 8 : 0,
              borderRadius: 12,
              width: focused ? 40 : 24,
              height: focused ? 32 : 24,
              justifyContent: 'center',
              alignItems: 'center',
            }}>
              <Ionicons name="chatbubble" size={focused ? 20 : size} color={focused ? '#ffffff' : color} />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: t('nav.profile'),
          tabBarIcon: ({ color, size, focused }) => (
            <View style={{
              backgroundColor: focused ? '#10B981' : 'transparent',
              padding: focused ? 8 : 0,
              borderRadius: 12,
              width: focused ? 40 : 24,
              height: focused ? 32 : 24,
              justifyContent: 'center',
              alignItems: 'center',
            }}>
              <Ionicons name="person" size={focused ? 20 : size} color={focused ? '#ffffff' : color} />
            </View>
          ),
        }}
      />
    </Tabs>
  );
}