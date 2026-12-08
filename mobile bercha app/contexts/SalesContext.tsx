import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Alert } from 'react-native';
import { api } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { SalesUser, SellerRegistration, WithdrawalRequest, SalesDashboard } from '@/lib/types';

interface SalesContextType {
  salesUser: SalesUser | null;
  registrations: SellerRegistration[];
  withdrawals: WithdrawalRequest[];
  dashboard: SalesDashboard | null;

  fetchDashboard: () => Promise<void>;
  fetchRegistrations: () => Promise<void>;
  fetchWithdrawals: () => Promise<void>;
  fetchAllData: () => Promise<void>;

  registerSeller: (data: {
    shopName: string; managerName: string; phone: string;
    email?: string; location: { city: string; address: string }; notes?: string;
  }) => Promise<boolean>;

  requestWithdrawal: (data: { amount: number; reason?: string }) => Promise<boolean>;
}

const SalesContext = createContext<SalesContextType | undefined>(undefined);

export function SalesProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [salesUser, setSalesUser] = useState<SalesUser | null>(null);
  const [registrations, setRegistrations] = useState<SellerRegistration[]>([]);
  const [withdrawals, setWithdrawals] = useState<WithdrawalRequest[]>([]);
  const [dashboard, setDashboard] = useState<SalesDashboard | null>(null);

  useEffect(() => {
    if (user?.role === 'sales') {
      if (user.salesUser) setSalesUser(user.salesUser as SalesUser);
      fetchAllData();
    }
  }, [user]);

  const authHeaders = () => ({
    'Authorization': `Bearer ${user?.token}`,
    'Content-Type': 'application/json',
  });

  const fetchAllData = async () => {
    if (!user || user.role !== 'sales') return;
    await Promise.all([fetchDashboard(), fetchRegistrations(), fetchWithdrawals()]);
  };

  const fetchDashboard = async () => {
    if (!user) return;
    try {
      const res = await fetch(api.salesDashboard, { headers: authHeaders() });
      if (res.ok) setDashboard(await res.json());
    } catch (e) { console.error(e); }
  };

  const fetchRegistrations = async () => {
    if (!user) return;
    try {
      const res = await fetch(api.salesMyRegistrations, { headers: authHeaders() });
      if (res.ok) { const data = await res.json(); setRegistrations(data.registrations || []); }
    } catch (e) { console.error(e); }
  };

  const fetchWithdrawals = async () => {
    if (!user) return;
    try {
      const res = await fetch(api.salesMyWithdrawals, { headers: authHeaders() });
      if (res.ok) { const data = await res.json(); setWithdrawals(data.withdrawals || []); }
    } catch (e) { console.error(e); }
  };

  const registerSeller = async (data: any): Promise<boolean> => {
    if (!user) return false;
    try {
      const res = await fetch(api.salesRegisterSeller, {
        method: 'POST', headers: authHeaders(), body: JSON.stringify(data),
      });
      const result = await res.json();
      if (res.ok) {
        Alert.alert('Success', 'Seller registration submitted for approval');
        fetchRegistrations();
        fetchDashboard();
        return true;
      }
      Alert.alert('Error', result.message || 'Failed to submit registration');
      return false;
    } catch {
      Alert.alert('Error', 'Network error');
      return false;
    }
  };

  const requestWithdrawal = async (data: { amount: number; reason?: string }): Promise<boolean> => {
    if (!user) return false;
    try {
      const res = await fetch(api.salesRequestWithdrawal, {
        method: 'POST', headers: authHeaders(), body: JSON.stringify(data),
      });
      const result = await res.json();
      if (res.ok) {
        Alert.alert('Success', 'Withdrawal request submitted');
        fetchWithdrawals();
        fetchDashboard();
        return true;
      }
      Alert.alert('Error', result.message || 'Failed to submit request');
      return false;
    } catch {
      Alert.alert('Error', 'Network error');
      return false;
    }
  };

  return (
    <SalesContext.Provider value={{
      salesUser, registrations, withdrawals, dashboard,
      fetchDashboard, fetchRegistrations, fetchWithdrawals, fetchAllData,
      registerSeller, requestWithdrawal,
    }}>
      {children}
    </SalesContext.Provider>
  );
}

export function useSales() {
  const ctx = useContext(SalesContext);
  if (!ctx) throw new Error('useSales must be used within SalesProvider');
  return ctx;
}
