import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Alert } from 'react-native';
import { api } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import {
  AppUser, Category, MenuItem, Order, DeliveryDriver,
  Shop, Payout, Ad,
} from '@/lib/types';

interface AdminContextType {
  users: AppUser[];
  categories: Category[];
  menuItems: MenuItem[];
  orders: Order[];
  deliveryDrivers: DeliveryDriver[];
  shops: Shop[];
  pendingPayouts: Shop[];
  pendingVerificationOrders: Order[];
  ads: Ad[];

  fetchAllData: () => Promise<void>;
  fetchPendingVerification: () => Promise<void>;
  fetchPendingPayouts: () => Promise<void>;

  updateOrderStatus: (orderId: string, status: string) => Promise<void>;
  assignOrderToDriver: (orderId: string, driverId: string) => Promise<void>;
  verifyScreenshot: (orderId: string, verified: boolean, rejectionReason?: string) => Promise<void>;

  createCategory: (data: FormData | any) => Promise<void>;
  updateCategory: (id: string, data: FormData | any) => Promise<void>;
  deleteCategory: (id: string) => Promise<void>;

  createMenuItem: (data: any) => Promise<void>;
  updateMenuItem: (id: string, data: any) => Promise<void>;
  deleteMenuItem: (id: string) => Promise<void>;
  uploadMenuImage: (file: any) => Promise<string | null>;

  createShop: (data: any) => Promise<void>;
  processPayout: (sellerId: string, amount: number, reference?: string) => Promise<void>;
  createDeliveryDriver: (data: any) => Promise<string | null>;

  createAd: (data: FormData) => Promise<void>;
  updateAd: (id: string, data: FormData) => Promise<void>;
  deleteAd: (id: string) => Promise<void>;
}

const AdminContext = createContext<AdminContextType | undefined>(undefined);

export function AdminProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [users, setUsers] = useState<AppUser[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [deliveryDrivers, setDeliveryDrivers] = useState<DeliveryDriver[]>([]);
  const [shops, setShops] = useState<Shop[]>([]);
  const [pendingPayouts, setPendingPayouts] = useState<Shop[]>([]);
  const [pendingVerificationOrders, setPendingVerificationOrders] = useState<Order[]>([]);
  const [ads, setAds] = useState<Ad[]>([]);

  useEffect(() => {
    if (user?.role === 'admin') fetchAllData();
  }, [user]);

  const authHeaders = () => ({
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${user?.token}`,
  });

  const fetchAllData = async () => {
    try {
      const [usersRes, categoriesRes, menuRes, ordersRes, deliveryRes, shopsRes, adsRes] =
        await Promise.all([
          fetch(api.users),
          fetch(api.categories),
          fetch(api.menu),
          fetch(api.orders),
          fetch(api.delivery),
          fetch(api.shops),
          fetch(api.ads),
        ]);

      if (usersRes.ok) setUsers(await usersRes.json());
      if (categoriesRes.ok) setCategories(await categoriesRes.json());
      if (menuRes.ok) setMenuItems(await menuRes.json());
      if (ordersRes.ok) {
        const fetched = await ordersRes.json();
        fetched.sort((a: Order, b: Order) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        setOrders(fetched);
      }
      if (deliveryRes.ok) setDeliveryDrivers(await deliveryRes.json());
      if (shopsRes.ok) setShops(await shopsRes.json());
      if (adsRes.ok) setAds(await adsRes.json());

      fetchPendingVerification();
      fetchPendingPayouts();
    } catch (e) {
      console.error('fetchAllData error', e);
    }
  };

  const fetchPendingVerification = async () => {
    try {
      const res = await fetch(api.pendingVerification);
      if (res.ok) {
        const data = await res.json();
        setPendingVerificationOrders(data.orders || []);
      }
    } catch (e) { console.error(e); }
  };

  const fetchPendingPayouts = async () => {
    try {
      const res = await fetch(api.payoutsPending);
      if (res.ok) {
        const data = await res.json();
        setPendingPayouts(data.sellers || []);
      }
    } catch (e) { console.error(e); }
  };

  const updateOrderStatus = async (orderId: string, status: string) => {
    try {
      const res = await fetch(api.orderStatus(orderId), {
        method: 'PUT', headers: authHeaders(), body: JSON.stringify({ status }),
      });
      if (res.ok) fetchAllData();
    } catch { Alert.alert('Error', 'Failed to update order status'); }
  };

  const assignOrderToDriver = async (orderId: string, driverId: string) => {
    try {
      const res = await fetch(api.assignOrder(orderId), {
        method: 'PUT', headers: authHeaders(), body: JSON.stringify({ assignedDriver: driverId }),
      });
      if (res.ok) fetchAllData();
    } catch { Alert.alert('Error', 'Failed to assign order'); }
  };

  const verifyScreenshot = async (orderId: string, verified: boolean, rejectionReason?: string) => {
    try {
      const res = await fetch(api.verifyScreenshot(orderId), {
        method: 'PUT',
        headers: authHeaders(),
        body: JSON.stringify({ verified, verifiedBy: user?.username, rejectionReason }),
      });
      if (res.ok) {
        Alert.alert('Success', verified ? 'Payment verified!' : 'Payment rejected');
        fetchAllData();
      }
    } catch { Alert.alert('Error', 'Failed to verify payment'); }
  };

  const createCategory = async (data: FormData | any) => {
    try {
      const isFormData = data instanceof FormData;
      const res = await fetch(api.categories, {
        method: 'POST',
        headers: isFormData ? { 'Accept': 'application/json' } : { 'Content-Type': 'application/json' },
        body: isFormData ? data : JSON.stringify(data),
      });
      if (res.ok) fetchAllData();
      else { const err = await res.json(); Alert.alert('Error', err.message || 'Failed to create category'); }
    } catch { Alert.alert('Error', 'Failed to create category'); }
  };

  const updateCategory = async (id: string, data: FormData | any) => {
    try {
      const isFormData = data instanceof FormData;
      const res = await fetch(api.category(id), {
        method: 'PUT',
        headers: isFormData ? { 'Accept': 'application/json' } : { 'Content-Type': 'application/json' },
        body: isFormData ? data : JSON.stringify(data),
      });
      if (res.ok) fetchAllData();
      else { const err = await res.json(); Alert.alert('Error', err.message || 'Failed to update category'); }
    } catch { Alert.alert('Error', 'Failed to update category'); }
  };

  const deleteCategory = async (id: string) => {
    try {
      const res = await fetch(api.category(id), { method: 'DELETE' });
      if (res.ok) fetchAllData();
    } catch { Alert.alert('Error', 'Failed to delete category'); }
  };

  const createMenuItem = async (data: any) => {
    try {
      const res = await fetch(api.menu, {
        method: 'POST', headers: authHeaders(), body: JSON.stringify(data),
      });
      if (res.ok) fetchAllData();
    } catch { Alert.alert('Error', 'Failed to create menu item'); }
  };

  const updateMenuItem = async (id: string, data: any) => {
    try {
      const res = await fetch(api.menuItem(id), {
        method: 'PUT', headers: authHeaders(), body: JSON.stringify(data),
      });
      if (res.ok) fetchAllData();
    } catch { Alert.alert('Error', 'Failed to update menu item'); }
  };

  const deleteMenuItem = async (id: string) => {
    try {
      const res = await fetch(api.menuItem(id), { method: 'DELETE' });
      if (res.ok) fetchAllData();
    } catch { Alert.alert('Error', 'Failed to delete menu item'); }
  };

  const uploadMenuImage = async (file: any): Promise<string | null> => {
    try {
      const formData = new FormData();
      formData.append('image', { uri: file.uri, type: 'image/jpeg', name: 'menu-item.jpg' } as any);
      const res = await fetch(api.menuUpload, {
        method: 'POST', headers: { 'Accept': 'application/json' }, body: formData,
      });
      if (res.ok) { const data = await res.json(); return data.path; }
      Alert.alert('Error', 'Failed to upload image');
      return null;
    } catch { Alert.alert('Error', 'Image upload failed'); return null; }
  };

  const createShop = async (data: any) => {
    try {
      const res = await fetch(api.shopRegister, {
        method: 'POST', headers: authHeaders(), body: JSON.stringify(data),
      });
      if (res.ok) { Alert.alert('Success', 'Shop created successfully'); fetchAllData(); }
      else { const err = await res.json(); Alert.alert('Error', err.message); }
    } catch { Alert.alert('Error', 'Failed to create shop'); }
  };

  const processPayout = async (sellerId: string, amount: number, reference?: string) => {
    try {
      const res = await fetch(api.payoutsProcess, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ sellerId, amount, reference, processedBy: user?.username }),
      });
      if (res.ok) { Alert.alert('Success', 'Payout processed successfully'); fetchAllData(); }
      else { const err = await res.json(); Alert.alert('Error', err.message); }
    } catch { Alert.alert('Error', 'Failed to process payout'); }
  };

  const createDeliveryDriver = async (data: any): Promise<string | null> => {
    try {
      const res = await fetch(api.delivery, {
        method: 'POST', headers: authHeaders(), body: JSON.stringify(data),
      });
      const result = await res.json();
      if (res.ok) {
        Alert.alert('Success', `Driver created. Password: ${result.temporaryPassword}`);
        fetchAllData();
        return result.temporaryPassword;
      }
      Alert.alert('Error', result.message);
      return null;
    } catch { Alert.alert('Error', 'Failed to create driver'); return null; }
  };

  const createAd = async (data: FormData) => {
    try {
      const res = await fetch(api.ads, {
        method: 'POST', headers: { 'Accept': 'application/json' }, body: data,
      });
      if (res.ok) { fetchAllData(); Alert.alert('Success', 'Ad created'); }
      else { const err = await res.json(); Alert.alert('Error', err.message || 'Failed to create ad'); }
    } catch { Alert.alert('Error', 'Failed to create ad'); }
  };

  const updateAd = async (id: string, data: FormData) => {
    try {
      const res = await fetch(api.adItem(id), {
        method: 'PUT', headers: { 'Accept': 'application/json' }, body: data,
      });
      if (res.ok) { fetchAllData(); Alert.alert('Success', 'Ad updated'); }
      else { const err = await res.json(); Alert.alert('Error', err.message || 'Failed to update ad'); }
    } catch { Alert.alert('Error', 'Failed to update ad'); }
  };

  const deleteAd = async (id: string) => {
    try {
      const res = await fetch(api.adItem(id), { method: 'DELETE' });
      if (res.ok) fetchAllData();
      else Alert.alert('Error', 'Failed to delete ad');
    } catch { Alert.alert('Error', 'Failed to delete ad'); }
  };

  return (
    <AdminContext.Provider value={{
      users, categories, menuItems, orders, deliveryDrivers, shops,
      pendingPayouts, pendingVerificationOrders, ads,
      fetchAllData, fetchPendingVerification, fetchPendingPayouts,
      updateOrderStatus, assignOrderToDriver, verifyScreenshot,
      createCategory, updateCategory, deleteCategory,
      createMenuItem, updateMenuItem, deleteMenuItem, uploadMenuImage,
      createShop, processPayout, createDeliveryDriver,
      createAd, updateAd, deleteAd,
    }}>
      {children}
    </AdminContext.Provider>
  );
}

export function useAdmin() {
  const ctx = useContext(AdminContext);
  if (!ctx) throw new Error('useAdmin must be used within AdminProvider');
  return ctx;
}
