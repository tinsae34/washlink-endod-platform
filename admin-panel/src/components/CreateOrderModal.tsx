import React, { useState, useEffect } from 'react';
import { X, Plus, Minus, Truck } from 'lucide-react';
import { itemsAPI, ordersAPI } from '../services/api';
import toast from 'react-hot-toast';

interface Item {
  id: string;
  name: string;
  price: number;
  category?: string;
  service_type?: string;
}

interface OrderItem {
  product_id: string;
  category_id: number;
  quantity: number;
  price: number;
  service_type: string;
}

interface CreateOrderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const CreateOrderModal: React.FC<CreateOrderModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const [loading, setLoading] = useState(false);
  const [items, setItems] = useState<Item[]>([]);
  const [selectedItems, setSelectedItems] = useState<Map<string, OrderItem>>(new Map());
  
  // Customer information
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  
  // Order information
  const [pickupAddress, setPickupAddress] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [delivery, setDelivery] = useState(false);
  const [deliveryKm, setDeliveryKm] = useState(0);
  const [deliveryCharge, setDeliveryCharge] = useState(0);
  const [notes, setNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('cash_on_delivery');
  const [cashOnDelivery, setCashOnDelivery] = useState(true);

  useEffect(() => {
    if (isOpen) {
      fetchItems();
    }
  }, [isOpen]);

  const fetchItems = async () => {
    try {
      const data = await itemsAPI.getAll({ is_active: true });
      setItems(data);
    } catch (error) {
      toast.error('Failed to fetch items');
      console.error('Error fetching items:', error);
    }
  };

  const handleAddItem = (item: Item) => {
    const existingItem = selectedItems.get(item.id);
    if (existingItem) {
      // Increase quantity
      setSelectedItems(new Map(selectedItems.set(item.id, {
        ...existingItem,
        quantity: existingItem.quantity + 1
      })));
    } else {
      // Add new item
      setSelectedItems(new Map(selectedItems.set(item.id, {
        product_id: item.id,
        category_id: 1, // Default category
        quantity: 1,
        price: item.price,
        service_type: item.service_type || 'Machine Wash'
      })));
    }
  };

  const handleRemoveItem = (itemId: string) => {
    const existingItem = selectedItems.get(itemId);
    if (existingItem && existingItem.quantity > 1) {
      // Decrease quantity
      setSelectedItems(new Map(selectedItems.set(itemId, {
        ...existingItem,
        quantity: existingItem.quantity - 1
      })));
    } else {
      // Remove item completely
      const newMap = new Map(selectedItems);
      newMap.delete(itemId);
      setSelectedItems(newMap);
    }
  };

  const calculateSubtotal = () => {
    let subtotal = 0;
    selectedItems.forEach(item => {
      subtotal += item.price * item.quantity;
    });
    return subtotal;
  };

  const calculateTotal = () => {
    return calculateSubtotal() + deliveryCharge;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!customerName || !customerPhone) {
      toast.error('Please provide customer name and phone number');
      return;
    }
    
    if (selectedItems.size === 0) {
      toast.error('Please select at least one item');
      return;
    }
    
    if (!pickupAddress) {
      toast.error('Please provide pickup address');
      return;
    }
    
    if (!deliveryAddress) {
      toast.error('Please provide delivery address');
      return;
    }

    setLoading(true);
    try {
      const orderData = {
        customer_name: customerName,
        customer_phone: customerPhone,
        customer_email: customerEmail || undefined,
        items: Array.from(selectedItems.values()),
        pickup_address: pickupAddress,
        delivery_address: deliveryAddress,
        delivery: delivery,
        delivery_km: deliveryKm,
        delivery_charge: deliveryCharge,
        notes: notes || undefined,
        payment_method: paymentMethod,
        cash_on_delivery: cashOnDelivery
      };

      await ordersAPI.createForCustomer(orderData);
      toast.success('Order created successfully!');
      onSuccess();
      handleClose();
    } catch (error: any) {
      toast.error(error.message || 'Failed to create order');
      console.error('Error creating order:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    // Reset form
    setCustomerName('');
    setCustomerPhone('');
    setCustomerEmail('');
    setPickupAddress('');
    setDeliveryAddress('');
    setDelivery(false);
    setDeliveryKm(0);
    setDeliveryCharge(0);
    setNotes('');
    setPaymentMethod('cash_on_delivery');
    setCashOnDelivery(true);
    setSelectedItems(new Map());
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg w-full max-w-4xl max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center">
          <h3 className="text-2xl font-semibold text-gray-900">Create New Order</h3>
          <button
            onClick={handleClose}
            className="text-gray-500 hover:text-gray-700 text-2xl font-bold transition-colors"
            aria-label="Close"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Customer Information */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <h4 className="text-lg font-medium text-gray-900 mb-4">Customer Information</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Full Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Phone Number <span className="text-red-500">*</span>
                </label>
                <input
                  type="tel"
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="+2519XXXXXXXX"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email (Optional)
                </label>
                <input
                  type="email"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Items Selection */}
          <div>
            <h4 className="text-lg font-medium text-gray-900 mb-4">Select Items</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="border border-gray-200 rounded-lg p-4 hover:border-blue-500 transition-colors"
                >
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h5 className="font-medium text-gray-900">{item.name}</h5>
                      <p className="text-sm text-gray-500">{item.service_type || 'Standard'}</p>
                    </div>
                    <span className="text-lg font-semibold text-blue-600">
                      ETB {item.price.toFixed(2)}
                    </span>
                  </div>
                  {selectedItems.has(item.id) ? (
                    <div className="flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => handleRemoveItem(item.id)}
                        className="p-1 rounded-full bg-red-100 text-red-600 hover:bg-red-200"
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="font-medium">{selectedItems.get(item.id)?.quantity || 0}</span>
                      <button
                        type="button"
                        onClick={() => handleAddItem(item)}
                        className="p-1 rounded-full bg-green-100 text-green-600 hover:bg-green-200"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleAddItem(item)}
                      className="w-full mt-2 px-3 py-1 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors text-sm"
                    >
                      Add
                    </button>
                  )}
                </div>
              ))}
            </div>

            {/* Selected Items Summary */}
            {selectedItems.size > 0 && (
              <div className="bg-gray-50 p-4 rounded-lg">
                <h5 className="font-medium text-gray-900 mb-3">Selected Items</h5>
                <div className="space-y-2">
                  {Array.from(selectedItems.entries()).map(([itemId, orderItem]) => {
                    const item = items.find(i => i.id === itemId);
                    return (
                      <div key={itemId} className="flex justify-between items-center">
                        <span className="text-sm text-gray-700">
                          {item?.name || 'Unknown'} × {orderItem.quantity}
                        </span>
                        <span className="font-medium">
                          ETB {(orderItem.price * orderItem.quantity).toFixed(2)}
                        </span>
                      </div>
                    );
                  })}
                </div>
                <div className="mt-3 pt-3 border-t border-gray-300 flex justify-between font-semibold">
                  <span>Subtotal:</span>
                  <span>ETB {calculateSubtotal().toFixed(2)}</span>
                </div>
              </div>
            )}
          </div>

          {/* Addresses */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Pickup Address <span className="text-red-500">*</span>
              </label>
              <textarea
                required
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={pickupAddress}
                onChange={(e) => setPickupAddress(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Delivery Address <span className="text-red-500">*</span>
              </label>
              <textarea
                required
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={deliveryAddress}
                onChange={(e) => setDeliveryAddress(e.target.value)}
              />
            </div>
          </div>

          {/* Delivery Options */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <div className="flex items-center mb-4">
              <input
                type="checkbox"
                id="delivery"
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                checked={delivery}
                onChange={(e) => setDelivery(e.target.checked)}
              />
              <label htmlFor="delivery" className="ml-2 flex items-center">
                <Truck className="h-4 w-4 mr-1" />
                <span className="text-sm font-medium text-gray-700">Requires Delivery</span>
              </label>
            </div>
            {delivery && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Delivery Distance (km)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.1"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={deliveryKm}
                    onChange={(e) => {
                      const km = parseFloat(e.target.value) || 0;
                      setDeliveryKm(km);
                      setDeliveryCharge(km * 5); // 5 ETB per km
                    }}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Delivery Charge (ETB)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={deliveryCharge}
                    onChange={(e) => setDeliveryCharge(parseFloat(e.target.value) || 0)}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Payment Options */}
          <div>
            <h4 className="text-lg font-medium text-gray-900 mb-4">Payment Options</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Payment Method
                </label>
                <select
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={paymentMethod}
                  onChange={(e) => {
                    setPaymentMethod(e.target.value);
                    setCashOnDelivery(e.target.value === 'cash_on_delivery');
                  }}
                >
                  <option value="cash_on_delivery">Cash on Delivery</option>
                  <option value="chapa">Chapa</option>
                  <option value="telebirr">Telebirr</option>
                </select>
              </div>
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="cashOnDelivery"
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  checked={cashOnDelivery}
                  onChange={(e) => setCashOnDelivery(e.target.checked)}
                />
                <label htmlFor="cashOnDelivery" className="ml-2 text-sm font-medium text-gray-700">
                  Cash on Delivery
                </label>
              </div>
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Notes (Optional)
            </label>
            <textarea
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Any special instructions or notes..."
            />
          </div>

          {/* Total Summary */}
          <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
            <div className="flex justify-between items-center mb-2">
              <span className="text-gray-700">Subtotal:</span>
              <span className="font-medium">ETB {calculateSubtotal().toFixed(2)}</span>
            </div>
            {delivery && (
              <div className="flex justify-between items-center mb-2">
                <span className="text-gray-700">Delivery Charge:</span>
                <span className="font-medium">ETB {deliveryCharge.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between items-center pt-2 border-t border-blue-300">
              <span className="text-lg font-semibold text-gray-900">Total:</span>
              <span className="text-lg font-bold text-blue-600">ETB {calculateTotal().toFixed(2)}</span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={handleClose}
              className="px-6 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400 transition-colors"
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors disabled:bg-blue-400 disabled:cursor-not-allowed flex items-center"
              disabled={loading}
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Creating...
                </>
              ) : (
                'Create Order'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateOrderModal;

