import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Alert } from 'react-native';
import { api } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { Product, Category, StockItem, Earnings, Payout } from '@/lib/types';

interface SellerContextType {
  products: Product[];
  categories: Category[];
  stock: StockItem[];
  earnings: Earnings | null;
  payouts: Payout[];
  orders: any[];

  fetchAllData: () => Promise<void>;
  fetchProducts: () => Promise<void>;
  fetchStock: () => Promise<void>;
  fetchEarnings: () => Promise<void>;
  fetchPayouts: () => Promise<void>;
  fetchOrders: () => Promise<void>;

  addProduct: (data: any) => Promise<void>;
  updateProduct: (id: string, data: any) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
  uploadProductImage: (file: any) => Promise<string | null>;

  updateStock: (menuId: string, data: { available?: boolean; inStock?: boolean; quantity?: number }) => Promise<void>;
  bulkUpdateStock: (updates: Array<{ menuId: string; inStock: boolean; quantity: number }>) => Promise<void>;

  updateBankAccount: (data: { holderName: string; bankName: string; accountNumber: string }) => Promise<void>;
}

const SellerContext = createContext<SellerContextType | undefined>(undefined);

export function SellerProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [stock, setStock] = useState<StockItem[]>([]);
  const [earnings, setEarnings] = useState<Earnings | null>(null);
  const [payouts, setPayouts] = useState<Payout[]>([]);
  const [orders, setOrders] = useState<any[]>([]);

  useEffect(() => {
    if (user?.role === 'seller') fetchAllData();
  }, [user]);

  const authHeaders = () => ({
    'Authorization': `Bearer ${user?.token}`,
    'Content-Type': 'application/json',
  });

  const fetchAllData = async () => {
    if (!user) return;
    await Promise.all([
      fetchProducts(),
      fetchStock(),
      fetchEarnings(),
      fetchPayouts(),
      fetchCategories(),
      fetchOrders(),
    ]);
  };

  const fetchOrders = async () => {
    if (!user) return;
    try {
      const res = await fetch(api.sellerOrders, { headers: authHeaders() });
      if (res.ok) { const data = await res.json(); setOrders(data.orders || []); }
    } catch (e) { console.error(e); }
  };

  const fetchCategories = async () => {
    try {
      const res = await fetch(api.categories);
      if (res.ok) setCategories(await res.json());
    } catch (e) { console.error(e); }
  };

  const fetchProducts = async () => {
    if (!user) return;
    try {
      const res = await fetch(api.myProducts, { headers: authHeaders() });
      if (res.ok) { const data = await res.json(); setProducts(data.products || []); }
    } catch (e) { console.error(e); }
  };

  const fetchStock = async () => {
    if (!user) return;
    try {
      const res = await fetch(api.myStock, { headers: authHeaders() });
      if (res.ok) setStock(await res.json());
    } catch (e) { console.error(e); }
  };

  const fetchEarnings = async () => {
    if (!user) return;
    try {
      const res = await fetch(api.earnings, { headers: authHeaders() });
      if (res.ok) { const data = await res.json(); setEarnings(data.earnings); }
    } catch (e) { console.error(e); }
  };

  const fetchPayouts = async () => {
    if (!user) return;
    try {
      const res = await fetch(api.sellerPayoutList, { headers: authHeaders() });
      if (res.ok) { const data = await res.json(); setPayouts(data.payouts || []); }
    } catch (e) { console.error(e); }
  };

  const addProduct = async (data: any) => {
    if (!user) return;
    try {
      const res = await fetch(api.addProduct, {
        method: 'POST', headers: authHeaders(), body: JSON.stringify(data),
      });
      if (res.ok) { Alert.alert('Success', 'Product added successfully'); fetchProducts(); }
      else { const err = await res.json(); Alert.alert('Error', err.message || 'Failed to add product'); }
    } catch { Alert.alert('Error', 'Failed to add product'); }
  };

  const updateProduct = async (id: string, data: any) => {
    if (!user) return;
    try {
      const res = await fetch(api.updateProduct(id), {
        method: 'PUT', headers: authHeaders(), body: JSON.stringify(data),
      });
      if (res.ok) { Alert.alert('Success', 'Product updated successfully'); fetchProducts(); }
      else { const err = await res.json(); Alert.alert('Error', err.message || 'Failed to update product'); }
    } catch { Alert.alert('Error', 'Failed to update product'); }
  };

  const deleteProduct = async (id: string) => {
    if (!user) return;
    try {
      const res = await fetch(api.deleteProduct(id), { method: 'DELETE', headers: authHeaders() });
      if (res.ok) { Alert.alert('Success', 'Product deleted'); fetchProducts(); }
    } catch { Alert.alert('Error', 'Failed to delete product'); }
  };

  const uploadProductImage = async (file: any): Promise<string | null> => {
    if (!user) return null;
    try {
      const formData = new FormData();
      formData.append('image', { uri: file.uri, type: 'image/jpeg', name: 'product.jpg' } as any);
      const res = await fetch(api.menuUpload, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${user.token}`, 'Accept': 'application/json' },
        body: formData,
      });
      if (res.ok) { const data = await res.json(); return data.path; }
      Alert.alert('Error', 'Failed to upload image');
      return null;
    } catch { Alert.alert('Error', 'Image upload failed'); return null; }
  };

  const updateStock = async (menuId: string, data: { available?: boolean; inStock?: boolean; quantity?: number }) => {
    if (!user) return;
    try {
      const res = await fetch(api.updateStock(menuId), {
        method: 'PUT', headers: authHeaders(), body: JSON.stringify(data),
      });
      if (res.ok) fetchStock();
    } catch { Alert.alert('Error', 'Failed to update stock'); }
  };

  const bulkUpdateStock = async (updates: Array<{ menuId: string; inStock: boolean; quantity: number }>) => {
    if (!user) return;
    try {
      const res = await fetch(api.bulkUpdateStock, {
        method: 'POST', headers: authHeaders(), body: JSON.stringify({ updates }),
      });
      if (res.ok) { Alert.alert('Success', 'Stock updated successfully'); fetchStock(); }
    } catch { Alert.alert('Error', 'Failed to update stock'); }
  };

  const updateBankAccount = async (data: { holderName: string; bankName: string; accountNumber: string }) => {
    if (!user) return;
    try {
      const res = await fetch(api.bankAccount, {
        method: 'PUT', headers: authHeaders(), body: JSON.stringify(data),
      });
      if (res.ok) { Alert.alert('Success', 'Bank account updated'); fetchEarnings(); }
      else { const err = await res.json(); Alert.alert('Error', err.message || 'Failed to update bank account'); }
    } catch { Alert.alert('Error', 'Failed to update bank account'); }
  };

  return (
    <SellerContext.Provider value={{
      products, categories, stock, earnings, payouts, orders,
      fetchAllData, fetchProducts, fetchStock, fetchEarnings, fetchPayouts, fetchOrders,
      addProduct, updateProduct, deleteProduct, uploadProductImage,
      updateStock, bulkUpdateStock, updateBankAccount,
    }}>
      {children}
    </SellerContext.Provider>
  );
}

export function useSeller() {
  const ctx = useContext(SellerContext);
  if (!ctx) throw new Error('useSeller must be used within SellerProvider');
  return ctx;
}
