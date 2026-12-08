import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, Alert, ActivityIndicator, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/contexts/AuthContext';
import api from '@/lib/api';

export default function DriverWallet() {
  const { user } = useAuth(); // Assuming this exposes driver details
  const [walletBalance, setWalletBalance] = useState(0);
  const [lifetimeEarnings, setLifetimeEarnings] = useState(0);
  const [completedDeliveries, setCompletedDeliveries] = useState(0);
  
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(true);
  const [withdrawing, setWithdrawing] = useState(false);

  useEffect(() => {
    fetchWalletStats();
  }, []);

  const fetchWalletStats = async () => {
    if (!user || !user.id) return;
    try {
      setLoading(true);
      // Ensure your backend /api/delivery routes support a GET for single driver to fetch stats
      // Standardizing this to assume we can get driver profile directly
      const response = await api.get(`/delivery/${user.id}`);
      if (response.data) {
        setWalletBalance(response.data.walletBalance || 0);
        setLifetimeEarnings(response.data.lifetimeEarnings || 0);
        setCompletedDeliveries(response.data.completedDeliveries || 0);
      }
    } catch (error) {
      console.error('Failed to fetch stats', error);
      Alert.alert('Error', 'Could not load wallet data');
    } finally {
      setLoading(false);
    }
  };

  const handleWithdrawal = async () => {
    const amount = Number(withdrawAmount);
    if (!amount || amount <= 0) {
      return Alert.alert('Invalid Amount', 'Please enter a valid amount.');
    }
    if (amount > walletBalance) {
      return Alert.alert('Insufficient Funds', 'You cannot withdraw more than your balance.');
    }

    Alert.alert('Request Withdrawal', `Are you sure you want to withdraw ${amount} ETB?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Confirm',
        onPress: async () => {
          try {
            setWithdrawing(true);
            const res = await api.post('/delivery/withdraw', {
              driverId: user.id,
              amount,
              reason,
            });
            Alert.alert('Success', 'Withdrawal request submitted successfully.');
            setWalletBalance(res.data.walletBalance);
            setWithdrawAmount('');
            setReason('');
          } catch (error) {
            Alert.alert('Error', 'Failed to request withdrawal. Try again.');
          } finally {
            setWithdrawing(false);
          }
        }
      }
    ]);
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#3b82f6" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      {/* Wallet Details Header */}
      <View style={styles.headerCard}>
        <View style={styles.headerTop}>
          <Text style={styles.balanceLabel}>Current Balance</Text>
          <Ionicons name="wallet-outline" size={24} color="#3b82f6" />
        </View>
        <Text style={styles.balanceAmount}>{walletBalance.toFixed(2)} ETB</Text>
      </View>

      {/* Lifetime Stats */}
      <View style={styles.statsCard}>
        <View style={styles.statColumn}>
          <Text style={styles.statLabel}>Lifetime Earnings</Text>
          <Text style={styles.statValue}>{lifetimeEarnings.toFixed(2)}</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.statColumn}>
          <Text style={styles.statLabel}>Total Deliveries</Text>
          <Text style={styles.statValue}>{completedDeliveries}</Text>
        </View>
      </View>

      {/* Withdrawal Form */}
      <View style={styles.formContainer}>
        <Text style={styles.formTitle}>Request Payout</Text>
        
        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>Amount (ETB)</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. 500"
            keyboardType="numeric"
            value={withdrawAmount}
            onChangeText={setWithdrawAmount}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>Remarks / Bank Details (Optional)</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Account number or phone for transfer..."
            multiline
            numberOfLines={3}
            value={reason}
            onChangeText={setReason}
          />
        </View>

        <TouchableOpacity 
          style={[styles.withdrawBtn, (withdrawing || Number(withdrawAmount) > walletBalance) && styles.withdrawBtnDisabled]}
          onPress={handleWithdrawal}
          disabled={withdrawing || Number(withdrawAmount) > walletBalance}
        >
          {withdrawing ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.withdrawBtnText}>Submit Request</Text>
          )}
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f3f4f6',
  },
  contentContainer: {
    padding: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerCard: {
    backgroundColor: '#fff',
    padding: 24,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    marginBottom: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#3b82f6',
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  balanceLabel: {
    fontSize: 16,
    color: '#6b7280',
    fontWeight: '600',
  },
  balanceAmount: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#111827',
  },
  statsCard: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  statColumn: {
    flex: 1,
    alignItems: 'center',
  },
  divider: {
    width: 1,
    backgroundColor: '#e5e7eb',
    marginHorizontal: 16,
  },
  statLabel: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 4,
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#374151',
  },
  formContainer: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  formTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1f2937',
    marginBottom: 16,
  },
  inputGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#f9fafb',
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  withdrawBtn: {
    backgroundColor: '#3b82f6',
    borderRadius: 8,
    padding: 14,
    alignItems: 'center',
    marginTop: 8,
  },
  withdrawBtnDisabled: {
    backgroundColor: '#93c5fd',
  },
  withdrawBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
});
