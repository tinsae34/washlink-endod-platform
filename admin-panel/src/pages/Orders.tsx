import React, { useState, useEffect } from 'react'
import { Search, Eye, Truck, UserPlus, Plus } from 'lucide-react';
import { ordersAPI, usersAPI, itemsAPI, providersAPI, driversAPI, providerSelfAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import CreateOrderModal from '../components/CreateOrderModal';

// === Type Definitions ===
interface User {
  id: number;
  full_name: string;
  phone: string;
  email: string;
  role: string;
  created_at: string;
}

interface Item {
  id: number;
  name: string;
  category_id: number;
  price: number;
  service_type: string;
  image?: string;
  is_active: boolean;
  created_at: string;
}

interface Provider {
    id: string;
    full_name: string;
}

interface Driver {
    id: string;
    full_name: string;
}

interface OrderItem {
  product_id: string | number;
  category_id: number;
  quantity: number;
  price: number;
  service_type: string;
  id: number;
  title?: string;
}

interface Order {
  id: number;
  user_id: number;
  service_provider_id?: number;
  driver_id?: number | null;
  items: OrderItem[];
  price_tag: number;
  subtotal: number;
  delivery: boolean;
  delivery_charge: number;
  status: string;
  created_at: string;
  pickup_address?: string;
  delivery_address?: string;
  user?: User;
  total_amount?: number;
}


// === React Component ===
const Orders: React.FC = () => {
  const { user } = useAuth();
  const isProvider = user?.role === 'premium_provider';
  // State for core functionality
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  // State for the details modal
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [showOrderModal, setShowOrderModal] = useState(false);

  // State for the assignment modal and its data
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [orderToAssign, setOrderToAssign] = useState<Order | null>(null);
  const [providers, setProviders] = useState<Provider[]>([]);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [selectedProviderId, setSelectedProviderId] = useState<string>('');
  const [selectedDriverId, setSelectedDriverId] = useState<string>('');
  const [isAssigning, setIsAssigning] = useState(false);

  // State for create order modal
  const [showCreateOrderModal, setShowCreateOrderModal] = useState(false);

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    try {
      setLoading(true);
      if (!isProvider) {
        const [providersData, driversData] = await Promise.all([
          providersAPI.getAll(),
          driversAPI.getAll(),
        ]);
        setProviders(providersData || []);
        setDrivers(driversData || []);
      }
      await fetchOrders();
    } catch (error) {
      console.error('Error fetching initial data:', error);
      toast.error('Failed to load initial page data.');
    } finally {
      setLoading(false);
    }
  };

  const fetchOrders = async () => {
    try {
      const ordersData: Order[] = isProvider
        ? await providerSelfAPI.getMyOrders()
        : await ordersAPI.getAll();
      const itemsRes = await itemsAPI.getAll().catch(() => []);
      const items: Item[] = Array.isArray(itemsRes) ? itemsRes : [];
      const itemMap = items.reduce((acc, item) => {
        acc[item.id.toString()] = item;
        return acc;
      }, {} as Record<string, Item>);
      const userIds = [...new Set(ordersData.map((o) => o.user_id))];
      const userPromises = userIds.map((id) => usersAPI.getById(id).catch(() => null));
      const users = await Promise.all(userPromises);
      const userMap = users.reduce((acc, user) => {
        if (user) acc[user.id] = user;
        return acc;
      }, {} as Record<number, User>);
      const enrichedOrders = ordersData.map((order) => {
        const subtotal = order.items.reduce((sum, item) => sum + item.price * (item.quantity || 1), 0);
        return {
          ...order,
          user: userMap[order.user_id],
          items: order.items.map((item) => {
            const productIdStr = item.product_id.toString();
            const product = itemMap[productIdStr];
            return { ...item, title: product?.name || `Item ${productIdStr}`, service_type: product?.service_type || item.service_type || 'Standard' };
          }),
          subtotal,
          delivery: order.delivery || order.delivery_charge > 0,
        };
      });
      setOrders(enrichedOrders);
    } catch (error) {
      console.error('Error fetching or enriching orders:', error);
      toast.error('Failed to load orders or related data');
    }
  };

  const handleStatusUpdate = async (orderId: number, newStatus: string) => {
    try {
      await ordersAPI.updateStatus(orderId, newStatus);
      toast.success('Order status updated successfully');
      await fetchOrders();
    } catch (error) {
      toast.error('Failed to update order status');
    }
  };

  const handleOpenAssignModal = (order: Order) => {
    setShowOrderModal(false);
    setOrderToAssign(order);
    setSelectedProviderId('');
    setSelectedDriverId('');
    setShowAssignModal(true);
  };

// AFTER (The final, correct code)
const handleAssignSubmit = async () => {
  if (!orderToAssign || !selectedProviderId || !selectedDriverId) {
    toast.error('Please select both a provider and a driver.');
    return;
  }
  setIsAssigning(true);
  try {
    // Pass the original string IDs directly to the API function
    await ordersAPI.assign(orderToAssign.id, selectedProviderId, selectedDriverId);

    toast.success(`Order #${orderToAssign.id} assigned successfully!`);
    setShowAssignModal(false);
    setOrderToAssign(null);
    await fetchOrders();
  } catch (error: any) {
    console.error('Error assigning order:', error);
    toast.error(error.message || 'Failed to assign the order.');
  } finally {
    setIsAssigning(false);
  }
};

  const filteredOrders = orders.filter((order) => {
    const matchesSearch =
      order.id.toString().includes(searchTerm) ||
      (order.user?.full_name && order.user.full_name.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (order.user?.phone && order.user.phone.includes(searchTerm));
    const matchesStatus = statusFilter === 'all' || order.status.toLowerCase() === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusBadgeColor = (status?: string) => {
    if (!status) return 'bg-gray-100 text-gray-800';
    switch (status.toLowerCase()) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'accepted':
      case 'assigned': return 'bg-blue-100 text-blue-800';
      case 'in_progress': return 'bg-purple-100 text-purple-800';
      case 'completed': return 'bg-green-100 text-green-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const statusOptions = [ 'pending', 'accepted', 'assigned', 'in_progress', 'ready_for_pickup', 'out_for_delivery', 'delivered', 'completed', 'cancelled' ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-4">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Orders</h1>
          <p className="text-gray-600">Manage and track all laundry orders</p>
        </div>
        <button
          onClick={() => setShowCreateOrderModal(true)}
          className="btn btn-primary flex items-center bg-blue-600 text-white hover:bg-blue-700 px-4 py-2 rounded-lg"
        >
          <Plus className="h-4 w-4 mr-2" />
          Create Order
        </button>
      </div>
      <div className="card p-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input type="text" placeholder="Search by ID, name, or phone..." className="input pl-10 w-full" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
          </div>
          <select className="input w-full sm:w-48" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} >
            <option value="all">All Status</option>
            {statusOptions.map((status) => ( <option key={status} value={status}> {status.replace(/_/g, ' ')} </option> ))}
          </select>
        </div>
      </div>

      <div className="card overflow-hidden shadow-lg">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Order</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Customer</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Items</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-10 text-center text-gray-500">No orders found.</td>
                </tr>
              ) : (
                filteredOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap"><div className="flex items-center"><div className="text-sm font-medium text-gray-900">#{order.id}</div>{order.delivery && <Truck className="ml-2 h-4 w-4 text-blue-500" />}</div></td>
                    <td className="px-6 py-4 whitespace-nowrap"><div className="text-sm font-medium text-gray-900">{order.user?.full_name || 'Unknown'}</div><div className="text-sm text-gray-500">{order.user?.phone || 'No phone'}</div></td>
                    <td className="px-6 py-4 whitespace-nowrap"><div className="text-sm text-gray-900">{order.items.length} item(s)</div></td>
                    <td className="px-6 py-4 whitespace-nowrap"><div className="text-sm font-medium text-gray-900">ETB {order.total_amount?.toFixed(2) || '0.00'}</div></td>
                    <td className="px-6 py-4 whitespace-nowrap"><span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusBadgeColor(order.status)}`}>{order.status.replace(/_/g, ' ')}</span></td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{order.created_at && !isNaN(new Date(order.created_at).getTime()) ? format(new Date(order.created_at), 'MMM dd, yyyy') : 'Unknown'}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex items-center justify-end space-x-2">
                        <button onClick={() => { setSelectedOrder(order); setShowOrderModal(true); }} className="text-primary-600 hover:text-primary-900 p-1" aria-label="View details">
                          <Eye className="h-4 w-4" />
                        </button>
                        <select value={order.status} onChange={(e) => handleStatusUpdate(order.id, e.target.value)} className="text-xs border border-gray-300 rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-primary-500">
                          {statusOptions.map((status) => ( <option key={status} value={status}> {status.replace(/_/g, ' ')} </option> ))}
                        </select>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Order Details Modal (with FULL content restored) */}
      {showOrderModal && selectedOrder && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="flex justify-between items-center mb-6 border-b pb-4">
              <h3 className="text-xl font-semibold text-gray-900">Order #{selectedOrder.id}</h3>
              <button onClick={() => setShowOrderModal(false)} className="text-gray-500 hover:text-gray-700 text-2xl font-bold" aria-label="Close">&times;</button>
            </div>
            
            <div className="space-y-6">
              <div>
                <h4 className="font-medium text-gray-900 mb-2">Customer Information</h4>
                <div className="bg-gray-50 p-4 rounded-lg space-y-1">
                  <p><strong>Name:</strong> {selectedOrder.user?.full_name || 'Unknown'}</p>
                  <p><strong>Phone:</strong> {selectedOrder.user?.phone || 'Not available'}</p>
                  <p><strong>Email:</strong> {selectedOrder.user?.email || 'Not available'}</p>
                </div>
              </div>

              <div>
                <h4 className="font-medium text-gray-900 mb-2">Order Details</h4>
                <div className="bg-gray-50 p-4 rounded-lg space-y-2">
                  <p><strong>Status:</strong> <span className={`ml-2 inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusBadgeColor(selectedOrder.status)}`}>{selectedOrder.status.replace('_', ' ')}</span></p>
                  <p><strong>Subtotal:</strong> ETB {selectedOrder.subtotal.toFixed(2)}</p>
                  <p><strong>Total:</strong> ETB {selectedOrder.total_amount?.toFixed(2) || '0.00'}</p>
                  <p><strong>Delivery:</strong> {selectedOrder.delivery ? 'Yes' : 'No'}</p>
                  {selectedOrder.delivery && (<p><strong>Delivery Charge:</strong> ETB {selectedOrder.delivery_charge.toFixed(2)}</p>)}
                  <p><strong>Created At:</strong> {format(new Date(selectedOrder.created_at), 'PPP p')}</p>
                </div>
              </div>

              <div>
                <h4 className="font-medium text-gray-900 mb-2">Items</h4>
                <div className="bg-gray-50 p-4 rounded-lg">
                  {selectedOrder.items.length > 0 ? (
                    <div className="space-y-3">
                      {selectedOrder.items.map((item, index) => (
                        <div key={index} className="flex justify-between py-2 border-b border-gray-200 last:border-b-0">
                          <div>
                            <span className="font-medium">{item.title}</span> <span className="text-gray-600">({item.service_type})</span>
                          </div>
                          <div className="text-right">
                            <div>Qty: {item.quantity} × ETB {item.price.toFixed(2)}</div>
                            <div className="font-semibold">ETB {(item.price * item.quantity).toFixed(2)}</div>
                          </div>
                        </div>
                      ))}
                      <div className="pt-3 border-t border-gray-300 font-semibold flex justify-between">
                        <span>Total</span>
                        <span>ETB {selectedOrder.total_amount?.toFixed(2) || '0.00'}</span>
                      </div>
                    </div>
                  ) : (<p className="text-gray-500">No items listed.</p>)}
                </div>
              </div>

              {(selectedOrder.pickup_address || selectedOrder.delivery_address) && (
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Addresses</h4>
                  <div className="bg-gray-50 p-4 rounded-lg space-y-2">
                    {selectedOrder.pickup_address && (<p><strong>Pickup:</strong> {selectedOrder.pickup_address}</p>)}
                    {selectedOrder.delivery_address && (<p><strong>Delivery:</strong> {selectedOrder.delivery_address}</p>)}
                  </div>
                </div>
              )}
            </div>

            <div className="mt-8 flex justify-between items-center">
              {selectedOrder.status.toLowerCase() === 'pending' && (
                <button onClick={() => handleOpenAssignModal(selectedOrder)} className="btn btn-primary px-4 py-2 rounded-lg flex items-center bg-green-600 text-white hover:bg-green-700">
                  <UserPlus className="h-4 w-4 mr-2" />
                  Assign Provider & Driver
                </button>
              )}
              <button onClick={() => setShowOrderModal(false)} className="btn btn-secondary px-6 py-2 rounded-lg bg-gray-200 hover:bg-gray-300 ml-auto">
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Assignment Modal */}
          {showAssignModal && orderToAssign && (
                <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-lg p-6 w-full max-w-lg shadow-2xl">
                        <div className="flex justify-between items-center mb-4 border-b pb-3">
                            <h3 className="text-xl font-semibold text-gray-900">Assign Order #{orderToAssign.id}</h3>
                            <button onClick={() => setShowAssignModal(false)} className="text-gray-500 hover:text-gray-700 text-2xl font-bold transition-colors" aria-label="Close">
                                &times;
                            </button>
                        </div>
                        
                        <div className="space-y-4">
                            <div>
                                <label htmlFor="provider" className="block text-sm font-medium text-gray-700 mb-2">
                                    Select Provider
                                    {providers.length === 0 && ( <span className="text-red-500 text-xs ml-2">(No providers available)</span> )}
                                </label>
                                <select 
                                    id="provider"
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 bg-white"
                                    value={selectedProviderId} 
                                    onChange={(e) => setSelectedProviderId(e.target.value)}
                                >
                                    <option value="" disabled> -- Choose a provider -- </option>
                                    {providers.map((p) => (
                                        <option key={p.id} value={p.id}>
                                            {/* FIX #2: Display `p.full_name` instead of `p.name` */}
                                            {p.full_name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            
                            <div>
                                <label htmlFor="driver" className="block text-sm font-medium text-gray-700 mb-2">
                                    Select Driver
                                    {drivers.length === 0 && ( <span className="text-red-500 text-xs ml-2">(No drivers available)</span> )}
                                </label>
                                <select 
                                    id="driver"
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 bg-white"
                                    value={selectedDriverId} 
                                    onChange={(e) => setSelectedDriverId(e.target.value)}
                                >
                                    <option value="" disabled> -- Choose a driver -- </option>
                                    {drivers.map((d) => (
                                        <option key={d.id} value={d.id}>
                                            {d.full_name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div className="mt-6 flex justify-end space-x-3">
                            <button onClick={() => setShowAssignModal(false)} className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400 transition-colors duration-200 disabled:opacity-50" disabled={isAssigning}>
                                Cancel
                            </button>
                            <button onClick={handleAssignSubmit} className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors duration-200 disabled:bg-blue-400 disabled:cursor-not-allowed flex items-center" disabled={isAssigning || !selectedProviderId || !selectedDriverId}>
                                {isAssigning ? ( <> <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div> Assigning... </> ) : ( 'Confirm Assignment' )}
                            </button>
                        </div>
                    </div>
                </div>
            )}

      {/* Create Order Modal */}
      <CreateOrderModal
        isOpen={showCreateOrderModal}
        onClose={() => setShowCreateOrderModal(false)}
        onSuccess={fetchOrders}
      />
    </div>
  );
};

export default Orders;