import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Alert } from 'react-native';
import { api } from '@/lib/api';

// Types
interface Admin {
    token: string;
    username: string;
}

interface User {
    _id: string;
    phone: string;
    name: string;
    createdAt: string;
}

interface Category {
    _id: string;
    name: string;
    description?: string;
    image?: string;
}

interface MenuItem {
    _id: string;
    name: string;
    description?: string;
    price: number;
    category?: Category;
    image?: string;
    available: boolean;
    seller?: Shop;
}

interface OrderItem {
    menu: MenuItem;
    quantity: number;
    price: number;
    seller?: string;
    sellerEarning?: number;
}

interface Order {
    _id: string;
    user: User;
    items: OrderItem[];
    address: string;
    totalAmount: number;
    currency?: string;
    status: string;
    payment: {
        payment_status: string;
        screenshot?: string;
        screenshotUploadedAt?: string;
        verifiedBy?: string;
        verifiedAt?: string;
        rejectionReason?: string;
    };
    assignedDriver?: string;
    createdAt: string;
}

interface DeliveryDriver {
    _id: string;
    name: string;
    phone: string;
    status: string;
    createdAt: string;
}

interface Shop {
    _id: string;
    name: string;
    phone: string;
    email?: string;
    isActive: boolean;
    bankAccount?: {
        holderName: string;
        bankName: string;
        accountNumber: string;
    };
    totalEarnings: number;
    pendingPayout: number;
    paidOut: number;
    manager: {
        username: string;
        fullName: string;
    };
    location: {
        address: string;
        city: string;
    };
    createdAt: string;
}

interface Payout {
    _id: string;
    seller: Shop;
    amount: number;
    status: string;
    processedAt?: string;
    reference?: string;
    notes?: string;
    createdAt: string;
}

interface Ad {
    _id: string;
    title: string;
    description: string;
    images: string[];
    active: boolean;
    createdAt: string;
}

interface AdminContextType {
    admin: Admin | null;
    loading: boolean;
    users: User[];
    categories: Category[];
    menuItems: MenuItem[];
    orders: Order[];
    deliveryDrivers: DeliveryDriver[];
    shops: Shop[];
    pendingPayouts: Shop[];
    pendingVerificationOrders: Order[];
    ads: Ad[];

    // Auth
    login: (username: string, password: string) => Promise<boolean>;
    logout: () => Promise<void>;

    // Data fetching
    fetchAllData: () => Promise<void>;
    fetchPendingVerification: () => Promise<void>;
    fetchPendingPayouts: () => Promise<void>;

    // Order actions
    updateOrderStatus: (orderId: string, status: string) => Promise<void>;
    assignOrderToDriver: (orderId: string, driverId: string) => Promise<void>;
    verifyScreenshot: (orderId: string, verified: boolean, rejectionReason?: string) => Promise<void>;

    // Category actions
    createCategory: (data: FormData | any) => Promise<void>;
    updateCategory: (id: string, data: FormData | any) => Promise<void>;
    deleteCategory: (id: string) => Promise<void>;

    // Menu actions
    createMenuItem: (data: any) => Promise<void>;
    updateMenuItem: (id: string, data: any) => Promise<void>;
    deleteMenuItem: (id: string) => Promise<void>;
    uploadMenuImage: (file: any) => Promise<string | null>;

    // Shop actions
    createShop: (data: any) => Promise<void>;

    // Payout actions
    processPayout: (sellerId: string, amount: number, reference?: string) => Promise<void>;

    // Driver actions
    createDeliveryDriver: (data: any) => Promise<string | null>;

    // Ad actions
    createAd: (data: FormData) => Promise<void>;
    updateAd: (id: string, data: FormData) => Promise<void>;
    deleteAd: (id: string) => Promise<void>;
}

const AdminContext = createContext<AdminContextType | undefined>(undefined);

export function AdminProvider({ children }: { children: ReactNode }) {
    const [admin, setAdmin] = useState<Admin | null>(null);
    const [loading, setLoading] = useState(true);
    const [users, setUsers] = useState<User[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
    const [orders, setOrders] = useState<Order[]>([]);
    const [deliveryDrivers, setDeliveryDrivers] = useState<DeliveryDriver[]>([]);
    const [shops, setShops] = useState<Shop[]>([]);
    const [pendingPayouts, setPendingPayouts] = useState<Shop[]>([]);
    const [pendingVerificationOrders, setPendingVerificationOrders] = useState<Order[]>([]);
    const [ads, setAds] = useState<Ad[]>([]);

    // Load admin from storage on mount
    useEffect(() => {
        loadAdmin();
    }, []);

    // Fetch data when admin is set
    useEffect(() => {
        if (admin) {
            fetchAllData();
        }
    }, [admin]);

    const loadAdmin = async () => {
        try {
            const savedAdmin = await AsyncStorage.getItem('admin');
            if (savedAdmin) {
                setAdmin(JSON.parse(savedAdmin));
            }
        } catch (error) {
            console.error('Error loading admin:', error);
        } finally {
            setLoading(false);
        }
    };

    const login = async (username: string, password: string): Promise<boolean> => {
        try {
            const response = await fetch(api.adminLogin, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password }),
            });
            const data = await response.json();

            if (response.ok) {
                const adminData = { token: data.token, username };
                setAdmin(adminData);
                await AsyncStorage.setItem('admin', JSON.stringify(adminData));
                return true;
            } else {
                Alert.alert('Login Failed', data.message || 'Invalid credentials');
                return false;
            }
        } catch (error) {
            Alert.alert('Error', 'Network error. Please try again.');
            return false;
        }
    };

    const logout = async () => {
        setAdmin(null);
        await AsyncStorage.removeItem('admin');
        setUsers([]);
        setCategories([]);
        setMenuItems([]);
        setOrders([]);
        setDeliveryDrivers([]);
        setShops([]);
    };

    const fetchAllData = async () => {
        try {
            const [usersRes, categoriesRes, menuRes, ordersRes, deliveryRes, shopsRes, adsRes] = await Promise.all([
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
                const fetchedOrders = await ordersRes.json();
                fetchedOrders.sort((a: Order, b: Order) =>
                    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
                );
                setOrders(fetchedOrders);
            }
            if (deliveryRes.ok) setDeliveryDrivers(await deliveryRes.json());
            if (shopsRes.ok) setShops(await shopsRes.json());
            if (adsRes.ok) setAds(await adsRes.json());

            // Also fetch pending items
            fetchPendingVerification();
            fetchPendingPayouts();
        } catch (error) {
            console.error('Error fetching data:', error);
        }
    };

    const fetchPendingVerification = async () => {
        try {
            const response = await fetch(api.pendingVerification);
            if (response.ok) {
                const data = await response.json();
                setPendingVerificationOrders(data.orders || []);
            }
        } catch (error) {
            console.error('Error fetching pending verification:', error);
        }
    };

    const fetchPendingPayouts = async () => {
        try {
            const response = await fetch(api.payoutsPending);
            if (response.ok) {
                const data = await response.json();
                setPendingPayouts(data.sellers || []);
            }
        } catch (error) {
            console.error('Error fetching pending payouts:', error);
        }
    };

    const updateOrderStatus = async (orderId: string, status: string) => {
        try {
            const response = await fetch(api.orderStatus(orderId), {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status }),
            });
            if (response.ok) {
                fetchAllData();
            }
        } catch (error) {
            Alert.alert('Error', 'Failed to update order status');
        }
    };

    const assignOrderToDriver = async (orderId: string, driverId: string) => {
        try {
            const response = await fetch(api.assignOrder(orderId), {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ assignedDriver: driverId }),
            });
            if (response.ok) {
                fetchAllData();
            }
        } catch (error) {
            Alert.alert('Error', 'Failed to assign order');
        }
    };

    const verifyScreenshot = async (orderId: string, verified: boolean, rejectionReason?: string) => {
        try {
            const response = await fetch(api.verifyScreenshot(orderId), {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ verified, verifiedBy: admin?.username, rejectionReason }),
            });
            if (response.ok) {
                Alert.alert('Success', verified ? 'Payment verified!' : 'Payment rejected');
                fetchAllData();
            }
        } catch (error) {
            Alert.alert('Error', 'Failed to verify payment');
        }
    };

    const createCategory = async (data: FormData | any) => {
        try {
            const isFormData = data instanceof FormData;
            const headers: any = isFormData ? { 'Accept': 'application/json' } : { 'Content-Type': 'application/json' };
            const body = isFormData ? data : JSON.stringify(data);

            const response = await fetch(api.categories, {
                method: 'POST',
                headers,
                body,
            });
            if (response.ok) {
                fetchAllData();
            } else {
                const err = await response.json();
                Alert.alert('Error', err.message || 'Failed to create category');
            }
        } catch (error) {
            Alert.alert('Error', 'Failed to create category');
        }
    };

    const updateCategory = async (id: string, data: FormData | any) => {
        try {
            const isFormData = data instanceof FormData;
            const headers: any = isFormData ? { 'Accept': 'application/json' } : { 'Content-Type': 'application/json' };
            const body = isFormData ? data : JSON.stringify(data);

            const response = await fetch(api.category(id), {
                method: 'PUT',
                headers,
                body,
            });
            if (response.ok) {
                fetchAllData();
            } else {
                const err = await response.json();
                Alert.alert('Error', err.message || 'Failed to update category');
            }
        } catch (error) {
            Alert.alert('Error', 'Failed to update category');
        }
    };

    const deleteCategory = async (id: string) => {
        try {
            const response = await fetch(api.category(id), { method: 'DELETE' });
            if (response.ok) {
                fetchAllData();
            }
        } catch (error) {
            Alert.alert('Error', 'Failed to delete category');
        }
    };

    const createMenuItem = async (data: any) => {
        try {
            const response = await fetch(api.menu, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data),
            });
            if (response.ok) {
                fetchAllData();
            }
        } catch (error) {
            Alert.alert('Error', 'Failed to create menu item');
        }
    };

    const updateMenuItem = async (id: string, data: any) => {
        try {
            const response = await fetch(api.menuItem(id), {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data),
            });
            if (response.ok) {
                fetchAllData();
            }
        } catch (error) {
            Alert.alert('Error', 'Failed to update menu item');
        }
    };

    const deleteMenuItem = async (id: string) => {
        try {
            const response = await fetch(api.menuItem(id), { method: 'DELETE' });
            if (response.ok) {
                fetchAllData();
            }
        } catch (error) {
            Alert.alert('Error', 'Failed to delete menu item');
        }
    };

    const createShop = async (data: any) => {
        try {
            const response = await fetch(api.shopRegister, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data),
            });
            if (response.ok) {
                Alert.alert('Success', 'Shop created successfully');
                fetchAllData();
            } else {
                const error = await response.json();
                Alert.alert('Error', error.message);
            }
        } catch (error) {
            Alert.alert('Error', 'Failed to create shop');
        }
    };

    const processPayout = async (sellerId: string, amount: number, reference?: string) => {
        try {
            const response = await fetch(api.payoutsProcess, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    sellerId,
                    amount,
                    reference,
                    processedBy: admin?.username
                }),
            });
            if (response.ok) {
                Alert.alert('Success', 'Payout processed successfully');
                fetchAllData();
            } else {
                const error = await response.json();
                Alert.alert('Error', error.message);
            }
        } catch (error) {
            Alert.alert('Error', 'Failed to process payout');
        }
    };

    const createDeliveryDriver = async (data: any): Promise<string | null> => {
        try {
            const response = await fetch(api.delivery, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data),
            });
            const result = await response.json();
            if (response.ok) {
                Alert.alert('Success', `Driver created. Password: ${result.temporaryPassword}`);
                fetchAllData();
                return result.temporaryPassword;
            } else {
                Alert.alert('Error', result.message);
                return null;
            }
        } catch (error) {
            Alert.alert('Error', 'Failed to create driver');
            return null;
        }
    };

    const uploadMenuImage = async (file: any): Promise<string | null> => {
        try {
            const formData = new FormData();
            formData.append('image', {
                uri: file.uri,
                type: 'image/jpeg',
                name: 'menu-item.jpg',
            } as any);

            const response = await fetch(api.menuUpload, {
                method: 'POST',
                headers: { 'Accept': 'application/json' },
                body: formData,
            });

            if (response.ok) {
                const data = await response.json();
                return data.path;
            } else {
                Alert.alert('Error', 'Failed to upload image');
                return null;
            }
        } catch (error) {
            Alert.alert('Error', 'Image upload failed');
            return null;
        }
    };

    const createAd = async (data: FormData) => {
        try {
            const response = await fetch(api.ads, {
                method: 'POST',
                headers: { 'Accept': 'application/json' },
                body: data,
            });
            if (response.ok) {
                fetchAllData();
                Alert.alert('Success', 'Ad created');
            } else {
                const err = await response.json();
                Alert.alert('Error', err.message || 'Failed to create ad');
            }
        } catch (error) {
            Alert.alert('Error', 'Failed to create ad');
        }
    };

    const updateAd = async (id: string, data: FormData) => {
        try {
            const response = await fetch(api.adItem(id), {
                method: 'PUT',
                headers: { 'Accept': 'application/json' },
                body: data,
            });
            if (response.ok) {
                fetchAllData();
                Alert.alert('Success', 'Ad updated');
            } else {
                const err = await response.json();
                Alert.alert('Error', err.message || 'Failed to update ad');
            }
        } catch (error) {
            Alert.alert('Error', 'Failed to update ad');
        }
    };

    const deleteAd = async (id: string) => {
        try {
            const response = await fetch(api.adItem(id), { method: 'DELETE' });
            if (response.ok) {
                fetchAllData();
            } else {
                Alert.alert('Error', 'Failed to delete ad');
            }
        } catch (error) {
            Alert.alert('Error', 'Failed to delete ad');
        }
    };

    return (
        <AdminContext.Provider
            value={{
                admin,
                loading,
                users,
                categories,
                menuItems,
                orders,
                deliveryDrivers,
                shops,
                pendingPayouts,
                pendingVerificationOrders,
                ads,
                login,
                logout,
                fetchAllData,
                fetchPendingVerification,
                fetchPendingPayouts,
                updateOrderStatus,
                assignOrderToDriver,
                verifyScreenshot,
                createCategory,
                updateCategory,
                deleteCategory,
                createMenuItem,
                updateMenuItem,
                deleteMenuItem,
                uploadMenuImage,
                createShop,
                processPayout,
                createDeliveryDriver,
                createAd,
                updateAd,
                deleteAd,
            }}
        >
            {children}
        </AdminContext.Provider>
    );
}

export function useAdmin() {
    const context = useContext(AdminContext);
    if (context === undefined) {
        throw new Error('useAdmin must be used within AdminProvider');
    }
    return context;
}
