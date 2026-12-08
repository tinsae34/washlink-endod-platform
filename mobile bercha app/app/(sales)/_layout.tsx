import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { TouchableOpacity, Alert } from 'react-native';
import { useAuth } from '@/contexts/AuthContext';
import { HapticTab } from '@/components/haptic-tab';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function SalesLayout() {
  const { logout } = useAuth();
  const insets = useSafeAreaInsets();

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Logout', style: 'destructive', onPress: logout },
    ]);
  };

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: '#10B981',
        tabBarInactiveTintColor: '#9ca3af',
        tabBarStyle: { 
          backgroundColor: '#fff', 
          borderTopColor: '#f0f0f0', 
          height: 60 + insets.bottom,
          paddingBottom: insets.bottom > 0 ? insets.bottom : 8,
          paddingTop: 6,
        },
        headerStyle: { backgroundColor: '#fff' },
        headerTintColor: '#333',
        headerTitleStyle: { fontWeight: '700' },
        tabBarButton: HapticTab,
        headerRight: () => (
          <TouchableOpacity onPress={handleLogout} style={{ marginRight: 16 }}>
            <Ionicons name="log-out-outline" size={24} color="#ef4444" />
          </TouchableOpacity>
        ),
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Dashboard',
          tabBarIcon: ({ color, size }) => <Ionicons name="home" size={size} color={color} />,
          headerTitle: 'Bercha Sales',
        }}
      />
      <Tabs.Screen
        name="register-sellers"
        options={{
          title: 'Register',
          tabBarIcon: ({ color, size }) => <Ionicons name="person-add" size={size} color={color} />,
          headerTitle: 'Register Seller',
        }}
      />
      <Tabs.Screen
        name="my-registrations"
        options={{
          title: 'My Sellers',
          tabBarIcon: ({ color, size }) => <Ionicons name="people" size={size} color={color} />,
          headerTitle: 'My Registrations',
        }}
      />
      <Tabs.Screen
        name="withdrawal-requests"
        options={{
          title: 'Withdrawals',
          tabBarIcon: ({ color, size }) => <Ionicons name="wallet" size={size} color={color} />,
          headerTitle: 'Withdrawal Requests',
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: 'Settings',
          tabBarIcon: ({ color, size }) => <Ionicons name="settings" size={size} color={color} />,
          headerTitle: 'Settings',
        }}
      />
    </Tabs>
  );
}
