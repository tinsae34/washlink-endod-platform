"use client"

import type React from "react"
import { useState, useEffect, useMemo } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { Toaster, toast } from "sonner"
import { useNavigate } from "react-router-dom"
import { useAuth } from "../context/AuthContext"
import { apiService, type Item as APIItem, type CreateOrderRequest } from "../services/api"
import {
  Plus,
  Minus,
  ShoppingCart,
  Trash2,
  MapPin,
  CreditCard,
  Search,
  ChevronDown,
  ChevronUp,
  Grid3X3,
  X,
  Loader2,
  Sparkles,
  Zap,
  Hand,
} from "lucide-react"

// Service Type Enum
enum ServiceTypeEnum {
  BY_HAND = "By Hand Wash",
  MACHINE = "Machine Wash",
  PREMIUM = "Premium Laundry Service",
}

// Use API Item interface but adapt for our UI
interface Item {
  id: number
  name: string
  price: number
  category: string
  is_active: boolean
  estimated_time: string
}

interface SelectedItem extends Item {
  quantity: number
  service_type: ServiceTypeEnum
}

// --- Main Booking Page Component ---
export default function BookingPage() {
  const navigate = useNavigate()
  const { user, isAuthenticated, logout } = useAuth()
  const [items, setItems] = useState<Item[]>([])
  const [selectedItems, setSelectedItems] = useState<SelectedItem[]>([])
  const [selectedServiceType, setSelectedServiceType] = useState<ServiceTypeEnum | null>(null)
  const [formData, setFormData] = useState({
    payment_method: "cash",
    delivery: false,
    delivery_km: 0,
    cash_on_delivery: true,
    pickup_address: "",
    delivery_address: "",
    notes: "",
  })
  const [loading, setLoading] = useState(false)
  const [itemsLoading, setItemsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [showServices, setShowServices] = useState(true)
  const [isCartOpen, setIsCartOpen] = useState(false)

  // Redirect if not authenticated
  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login')
    }
  }, [isAuthenticated, navigate])

  // Load items from API
  useEffect(() => {
    const loadItems = async () => {
      setItemsLoading(true)
      try {
        const response = await apiService.getItems()
        if (response.data) {
          // Convert API items to our format
          const convertedItems: Item[] = response.data.map(item => ({
            id: item.id,
            name: item.name,
            price: item.price,
            category: item.category,
            is_active: item.is_active,
            estimated_time: item.estimated_time
          }))
          setItems(convertedItems.filter(item => item.is_active))
        } else {
          toast.error('Failed to load services')
        }
      } catch (error) {
        console.error('Error loading items:', error)
        toast.error('Failed to load services')
      } finally {
        setItemsLoading(false)
      }
    }

    if (isAuthenticated) {
      loadItems()
    }
  }, [isAuthenticated])

  const handleLogout = async () => {
    await logout()
    navigate('/')
  }

  const toggleServices = () => setShowServices((prev) => !prev)

  const addItemToCart = (item: Item) => {
    if (!selectedServiceType) {
      toast.error("Please select a service type first!")
      return
    }
    const itemWithService = { ...item, service_type: selectedServiceType }
    const existingItem = selectedItems.find(
      (selected) => selected.id === item.id && selected.service_type === selectedServiceType,
    )

    if (existingItem) {
      setSelectedItems((prev) =>
        prev.map((selected) =>
          selected.id === item.id && selected.service_type === selectedServiceType
            ? { ...selected, quantity: selected.quantity + 1 }
            : selected,
        ),
      )
    } else {
      setSelectedItems((prev) => [...prev, { ...itemWithService, quantity: 1 }])
    }
    toast.success(`${item.name} (${selectedServiceType}) added to cart!`)
  }

  const updateQuantity = (itemId: number, serviceType: ServiceTypeEnum, newQuantity: number) => {
    if (newQuantity <= 0) {
      removeItem(itemId, serviceType)
      return
    }
    setSelectedItems((prev) =>
      prev.map((item) =>
        item.id === itemId && item.service_type === serviceType ? { ...item, quantity: newQuantity } : item,
      ),
    )
  }

  const removeItem = (itemId: number, serviceType: ServiceTypeEnum) => {
    const itemToRemove = selectedItems.find((item) => item.id === itemId && item.service_type === serviceType)
    if (itemToRemove) {
      toast.error(`${itemToRemove.name} (${serviceType}) removed from cart.`)
    }
    setSelectedItems((prev) => prev.filter((item) => !(item.id === itemId && item.service_type === serviceType)))
  }

  const calculateSubtotal = () =>
    selectedItems.reduce((total, item) => total + item.price * item.quantity, 0)
  const calculateDeliveryCharge = () => (formData.delivery ? formData.delivery_km * 5 : 0)
  const calculateTotal = () => calculateSubtotal() + calculateDeliveryCharge()

  const filteredItems = useMemo(() => {
    if (!selectedServiceType) return []
    let filtered = items
    if (searchQuery) {
      filtered = filtered.filter((item) => item.name.toLowerCase().includes(searchQuery.toLowerCase()))
    }
    return filtered
  }, [items, selectedServiceType, searchQuery])

  // --- UPDATED SUBMIT FUNCTION WITH NEW API ---
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!user) {
      toast.error("User data is missing. Please log in again.")
      return
    }
    if (selectedItems.length === 0) {
      toast.error("Please select at least one service.")
      return
    }
    if (!formData.pickup_address.trim()) {
      toast.error("Please enter pickup address.")
      return
    }
    if (!formData.delivery_address.trim()) {
      toast.error("Please enter delivery address.")
      return
    }

    setLoading(true)
    try {
      const orderItems = selectedItems.map((item) => ({
        product_id: item.id.toString(),
        category_id: 1, // Default category for now
        quantity: item.quantity,
        price: item.price,
        service_type: item.service_type,
      }))

      const orderData: CreateOrderRequest = {
        pickup_address: formData.pickup_address,
        delivery_address: formData.delivery_address,
        total_amount: calculateTotal(),
        items: orderItems,
        notes: formData.notes,
        payment_method: formData.payment_method,
        cash_on_delivery: formData.cash_on_delivery,
      }

      console.log("Creating order with data:", orderData)

      const response = await apiService.createOrder(orderData)

      if (response.data) {
        toast.success("Order created successfully!")
        setSelectedItems([])
        setSelectedServiceType(null)
        setFormData({
          payment_method: "cash",
          delivery: false,
          delivery_km: 0,
          cash_on_delivery: true,
          pickup_address: "",
          delivery_address: "",
          notes: "",
        })
      } else {
        console.error("API Error:", response.error)
        toast.error(response.error || "Failed to create order.")
      }
    } catch (err) {
      console.error("Network Error:", err)
      toast.error("A network error occurred. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  // Conditional Rendering for Loading State
  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-blue-600 animate-spin mx-auto mb-4" />
          <p className="text-lg text-gray-600">Loading User Data...</p>
        </div>
      </div>
    )
  }

  return (
    <>
      <Toaster richColors position="top-right" />
      <div className="min-h-screen bg-gray-50 font-sans">
        <Header user={user} onLogout={handleLogout} />

        <main className="max-w-screen-xl mx-auto p-4 lg:p-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 lg:gap-8">
            {/* Left Column: Service Type Selection & Services */}
            <div className="lg:col-span-2 space-y-6">
              <ServiceTypeSelection
                selectedServiceType={selectedServiceType}
                setSelectedServiceType={setSelectedServiceType}
                setSelectedItems={setSelectedItems}
                setSearchQuery={setSearchQuery}
              />

              {selectedServiceType && (
                <ServiceSelection
                  items={items}
                  filteredItems={filteredItems}
                  selectedItems={selectedItems}
                  searchQuery={searchQuery}
                  setSearchQuery={setSearchQuery}
                  showServices={showServices}
                  toggleServices={toggleServices}
                  addItemToCart={addItemToCart}
                  updateQuantity={updateQuantity}
                  selectedServiceType={selectedServiceType}
                  itemsLoading={itemsLoading}
                />
              )}
            </div>

            {/* Right Column: Cart & Booking (Sticky on Desktop) */}
            <div className="hidden lg:block lg:sticky top-6 space-y-6 self-start">
              <Cart selectedItems={selectedItems} calculateSubtotal={calculateSubtotal} removeItem={removeItem} />
              <BookingForm
                formData={formData}
                setFormData={setFormData}
                handleSubmit={handleSubmit}
                calculateDeliveryCharge={calculateDeliveryCharge}
                calculateTotal={calculateTotal}
                loading={loading}
                hasItems={selectedItems.length > 0}
              />
            </div>
          </div>
        </main>

        {/* Mobile Only: Floating Cart Button and Cart Modal */}
        <MobileCart
          isCartOpen={isCartOpen}
          setIsCartOpen={setIsCartOpen}
          selectedItems={selectedItems}
          calculateSubtotal={calculateSubtotal}
          removeItem={removeItem}
          formData={formData}
          setFormData={setFormData}
          handleSubmit={handleSubmit}
          calculateDeliveryCharge={calculateDeliveryCharge}
          calculateTotal={calculateTotal}
          loading={loading}
        />
      </div>
    </>
  )
}

// --- SUB-COMPONENTS ---

const Header = ({ user, onLogout }: { user: any, onLogout: () => void }) => (
  <header className="bg-white/80 backdrop-blur-lg border-b border-gray-200 sticky top-0 z-20">
    <div className="max-w-screen-xl mx-auto px-4 lg:px-6 py-3">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-green-500 bg-clip-text text-transparent">
          WashLink Booking
        </h1>
        <div className="flex items-center gap-4">
          <span className="hidden sm:inline text-sm text-gray-600">Welcome, {user?.full_name || user?.phone_number}</span>
          <button
            onClick={onLogout}
            className="text-sm font-medium text-gray-600 hover:text-blue-600 transition-colors"
          >
            Logout
          </button>
        </div>
      </div>
    </div>
  </header>
)

const ServiceTypeSelection = ({ selectedServiceType, setSelectedServiceType, setSelectedItems, setSearchQuery }) => {
  const serviceTypes = [
    {
      type: ServiceTypeEnum.BY_HAND,
      icon: Hand,
      color: "from-green-500 to-emerald-600",
      description: "Gentle hand washing for delicate items",
    },
    {
      type: ServiceTypeEnum.MACHINE,
      icon: Zap,
      color: "from-blue-500 to-cyan-600",
      description: "Efficient machine washing for everyday items",
    },
    {
      type: ServiceTypeEnum.PREMIUM,
      icon: Sparkles,
      color: "from-purple-500 to-pink-600",
      description: "Premium care for special garments",
    },
  ]

  const handleServiceTypeSelect = (serviceType: ServiceTypeEnum) => {
    setSelectedServiceType(serviceType)
    setSelectedItems([])
    setSearchQuery("")
    toast.success(`${serviceType} selected! All items are now available.`)
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-4 sm:p-6">
      <div className="text-center mb-6">
        <h2 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-2">Choose Your Service Type</h2>
        <p className="text-gray-600">All items are available for every service type.</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {serviceTypes.map(({ type, icon: Icon, color, description }) => (
          <motion.button
            key={type}
            onClick={() => handleServiceTypeSelect(type)}
            className={`relative p-6 rounded-2xl border-2 transition-all duration-300 text-left ${
              selectedServiceType === type
                ? "border-blue-500 bg-blue-50 shadow-lg scale-105"
                : "border-gray-200 bg-white hover:border-gray-300 hover:shadow-md"
            }`}
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.98 }}
          >
            <div className={`w-12 h-12 rounded-xl bg-gradient-to-r ${color} flex items-center justify-center mb-4`}>
              <Icon className="w-6 h-6 text-white" />
            </div>
            <h3 className="font-bold text-lg text-gray-800 mb-2">{type}</h3>
            <p className="text-sm text-gray-600 leading-relaxed mb-2">{description}</p>
            {selectedServiceType === type && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="absolute top-3 right-3 w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center"
              >
                <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path
                    fillRule="evenodd"
                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                    clipRule="evenodd"
                  />
                </svg>
              </motion.div>
            )}
          </motion.button>
        ))}
      </div>
    </div>
  )
}

const ServiceSelection = ({
  filteredItems,
  selectedItems,
  searchQuery,
  setSearchQuery,
  showServices,
  toggleServices,
  addItemToCart,
  updateQuantity,
  selectedServiceType,
  itemsLoading,
}) => (
  <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-4 sm:p-6">
    <div className="flex justify-between items-center mb-6">
      <div>
        <h2 className="text-xl sm:text-2xl font-bold text-gray-800">{selectedServiceType} Items</h2>
        <p className="text-sm text-gray-600 mt-1">{filteredItems.length} items available</p>
      </div>
      <button
        onClick={toggleServices}
        className="flex items-center gap-2 bg-gray-100 text-gray-700 px-4 py-2 rounded-lg font-medium hover:bg-gray-200 transition-all duration-200 text-sm"
      >
        <Grid3X3 className="w-4 h-4" />
        <span>{showServices ? "Hide" : "Show"}</span>
        {showServices ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
      </button>
    </div>
    <AnimatePresence>
      {showServices && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.3, ease: "easeInOut" }}
          className="overflow-hidden"
        >
          <div className="relative mb-6">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search for a service..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-shadow"
            />
          </div>
          <div className="space-y-3">
            {itemsLoading ? (
              <div className="text-center py-8">
                <Loader2 className="w-8 h-8 text-blue-600 animate-spin mx-auto mb-4" />
                <p className="text-gray-500">Loading services...</p>
              </div>
            ) : (
              <AnimatePresence>
                {filteredItems.length > 0 ? (
                  filteredItems.map((item, index) => (
                    <ServiceItem
                      key={item.id}
                      item={item}
                      selectedItem={selectedItems.find((s) => s.id === item.id && s.service_type === selectedServiceType)}
                      onAddToCart={addItemToCart}
                      onUpdateQuantity={updateQuantity}
                      index={index}
                      selectedServiceType={selectedServiceType}
                    />
                  ))
                ) : (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-8">
                    <p className="text-gray-500">
                      {searchQuery ? `No items found for "${searchQuery}"` : `No items available`}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  </div>
)

const ServiceItem = ({ item, selectedItem, onAddToCart, onUpdateQuantity, index, selectedServiceType }) => {
  const isSelected = !!selectedItem
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
      layout
      className={`p-4 rounded-xl transition-all duration-300 ${
        isSelected
          ? "bg-blue-50 border-2 border-blue-500 shadow-md"
          : "bg-gray-50 border-2 border-transparent hover:border-gray-300"
      } ${!item.is_active ? "opacity-60 cursor-not-allowed" : ""}`}
    >
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex-1">
          <h3 className="font-semibold text-lg text-gray-800">{item.name}</h3>
          <div className="flex items-center gap-2 text-sm">
            <span className="font-medium text-gray-700">ETB {item.price.toFixed(2)}</span>
            <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full">{selectedServiceType}</span>
          </div>
          <p className="text-sm text-gray-600">{item.estimated_time}</p>
        </div>
        <div className="flex items-center gap-4 w-full sm:w-auto">
          {item.is_active &&
            (isSelected ? (
              <motion.div
                layout
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="flex items-center gap-2 bg-white rounded-full p-1 shadow-sm w-full justify-between"
              >
                <button
                  onClick={() => onUpdateQuantity(item.id, selectedServiceType, selectedItem.quantity - 1)}
                  className="w-8 h-8 rounded-full bg-red-100 text-red-600 flex items-center justify-center hover:bg-red-200 transition-colors"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-8 text-center font-bold text-lg text-gray-800">{selectedItem.quantity}</span>
                <button
                  onClick={() => onUpdateQuantity(item.id, selectedServiceType, selectedItem.quantity + 1)}
                  className="w-8 h-8 rounded-full bg-green-100 text-green-600 flex items-center justify-center hover:bg-green-200 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </motion.div>
            ) : (
              <button
                onClick={() => onAddToCart(item)}
                className="w-full sm:w-auto bg-blue-500 text-white px-6 py-2 rounded-full font-semibold hover:bg-blue-600 transition-all duration-200 flex items-center justify-center gap-2"
              >
                <Plus className="w-5 h-5" />
                Add
              </button>
            ))}
        </div>
      </div>
    </motion.div>
  )
}

const Cart = ({ selectedItems, calculateSubtotal, removeItem }) => (
  <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-4 sm:p-6">
    <div className="flex items-center gap-3 mb-4">
      <ShoppingCart className="w-6 h-6 text-blue-600" />
      <h3 className="text-xl font-bold text-gray-800">Your Order</h3>
      <span className="ml-auto bg-blue-100 text-blue-800 text-sm font-semibold px-2.5 py-1 rounded-full">
        {selectedItems.reduce((acc, item) => acc + item.quantity, 0)}
      </span>
    </div>
    <div className="max-h-60 overflow-y-auto space-y-3 pr-2 -mr-2">
      <AnimatePresence>
        {selectedItems.length > 0 ? (
          selectedItems.map((item) => (
            <motion.div
              key={`${item.id}-${item.service_type}`}
              layout
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
              className="flex justify-between items-center p-3 bg-gray-50 rounded-lg"
            >
              <div>
                <h4 className="font-medium text-gray-800">{item.name}</h4>
                <p className="text-sm text-gray-600">
                  ETB {item.price.toFixed(2)} × {item.quantity}
                </p>
                <p className="text-xs text-blue-600">{item.service_type}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-semibold text-gray-800">
                  ETB {(item.price * item.quantity).toFixed(2)}
                </span>
                <button
                  onClick={() => removeItem(item.id, item.service_type)}
                  className="text-gray-400 hover:text-red-500 p-1 rounded-full transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          ))
        ) : (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-10">
            <ShoppingCart className="w-12 h-12 text-gray-300 mx-auto mb-2" />
            <p className="text-gray-500">Your cart is empty</p>
            <p className="text-sm text-gray-400">Add services to get started.</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
    {selectedItems.length > 0 && (
      <div className="border-t border-gray-200 pt-4 mt-4">
        <div className="flex justify-between items-center text-lg font-bold">
          <span className="text-gray-800">Subtotal:</span>
          <span className="text-green-600">ETB {calculateSubtotal().toFixed(2)}</span>
        </div>
      </div>
    )}
  </div>
)

const BookingForm = ({
  formData,
  setFormData,
  handleSubmit,
  calculateDeliveryCharge,
  calculateTotal,
  loading,
  hasItems,
}) => (
  <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-4 sm:p-6">
    <h2 className="text-xl font-bold mb-6 text-gray-800">Booking Details</h2>
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Address Fields */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Pickup Address</label>
        <input
          type="text"
          value={formData.pickup_address}
          onChange={(e) => setFormData((prev) => ({ ...prev, pickup_address: e.target.value }))}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
          placeholder="Enter pickup address"
          required
        />
      </div>
      
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Delivery Address</label>
        <input
          type="text"
          value={formData.delivery_address}
          onChange={(e) => setFormData((prev) => ({ ...prev, delivery_address: e.target.value }))}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
          placeholder="Enter delivery address"
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Payment Method</label>
        <div className="grid grid-cols-2 gap-3">
          <PaymentOption id="cash" label="Cash" icon={CreditCard} formData={formData} setFormData={setFormData} />
          <PaymentOption
            id="telebirr"
            label="Tele Birr"
            icon={CreditCard}
            formData={formData}
            setFormData={setFormData}
            comingSoon={true}
          />
        </div>
      </div>
      <div className="flex items-center">
        <input
          type="checkbox"
          id="delivery"
          checked={formData.delivery}
          onChange={(e) => setFormData((prev) => ({ ...prev, delivery: e.target.checked }))}
          className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
        />
        <label htmlFor="delivery" className="ml-2 text-sm font-medium text-gray-700 flex items-center gap-2">
          <MapPin className="w-4 h-4" />
          Request Delivery
        </label>
      </div>
      <AnimatePresence>
        {formData.delivery && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="pl-6 pt-2 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Delivery Distance (km)</label>
                <input
                  type="number"
                  step="0.1"
                  value={formData.delivery_km}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, delivery_km: Number.parseFloat(e.target.value) || 0 }))
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  placeholder="e.g., 5.5"
                />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Special Instructions (Optional)</label>
        <textarea
          value={formData.notes}
          onChange={(e) => setFormData((prev) => ({ ...prev, notes: e.target.value }))}
          rows={3}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none resize-none"
          placeholder="e.g., Please use fabric softener."
        />
      </div>
      {hasItems && (
        <div className="bg-gray-50 p-4 rounded-lg border">
          <div className="space-y-2">
            <div className="flex justify-between text-sm text-gray-600">
              <span>Subtotal:</span>
              <span>ETB {(calculateTotal() - calculateDeliveryCharge()).toFixed(2)}</span>
            </div>
            {formData.delivery && (
              <div className="flex justify-between text-sm text-gray-600">
                <span>Delivery:</span>
                <span>ETB {calculateDeliveryCharge().toFixed(2)}</span>
              </div>
            )}
            <div className="border-t pt-2 mt-2 flex justify-between items-baseline text-lg font-bold">
              <span className="text-gray-800">Total:</span>
              <span className="text-2xl text-blue-600">ETB {calculateTotal().toFixed(2)}</span>
            </div>
          </div>
        </div>
      )}
      <button
        type="submit"
        disabled={loading || !hasItems}
        className="w-full bg-gradient-to-r from-blue-600 to-green-500 text-white py-3 rounded-lg font-bold text-base hover:opacity-90 transition-opacity duration-300 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl flex items-center justify-center gap-2"
      >
        {loading ? <Loader2 className="animate-spin" /> : "Place Order"}
      </button>
    </form>
  </div>
)

const PaymentOption = ({ id, label, icon: Icon, formData, setFormData, comingSoon = false }) => {
  const isSelected = formData.payment_method === id
  return (
    <label
      className={`p-4 border rounded-lg cursor-pointer transition-all duration-200 relative ${
        isSelected && !comingSoon ? "border-blue-500 bg-blue-50 ring-2 ring-blue-500" : "border-gray-300 bg-white"
      } ${comingSoon ? "opacity-50 cursor-not-allowed" : "hover:border-blue-400"}`}
    >
      <input
        type="radio"
        name="payment_method"
        value={id}
        checked={isSelected}
        onChange={(e) => setFormData((prev) => ({ ...prev, payment_method: e.target.value }))}
        className="sr-only"
        disabled={comingSoon}
      />
      <div className="flex items-center gap-3">
        <Icon className={`w-6 h-6 ${isSelected && !comingSoon ? "text-blue-600" : "text-gray-500"}`} />
        <span className="font-semibold text-gray-800">{label}</span>
      </div>
      {comingSoon && (
        <span className="absolute top-1 right-2 text-xs font-bold text-gray-500 bg-gray-200 px-1.5 py-0.5 rounded-full">
          Soon
        </span>
      )}
    </label>
  )
}

const MobileCart = ({ isCartOpen, setIsCartOpen, ...props }) => {
  const { selectedItems, calculateTotal } = props
  if (selectedItems.length === 0 && !isCartOpen) return null

  return (
    <>
      <AnimatePresence>
        {!isCartOpen && selectedItems.length > 0 && (
          <motion.div
            initial={{ y: 100 }}
            animate={{ y: 0 }}
            exit={{ y: 100 }}
            className="fixed bottom-4 right-4 z-20 lg:hidden"
          >
            <button
              onClick={() => setIsCartOpen(true)}
              className="bg-gradient-to-r from-blue-600 to-green-500 text-white rounded-full shadow-lg p-4 flex items-center justify-center"
            >
              <ShoppingCart className="w-6 h-6" />
              <span className="ml-2 font-bold">ETB {calculateTotal().toFixed(2)}</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {isCartOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/40 z-30 lg:hidden"
            onClick={() => setIsCartOpen(false)}
          >
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="absolute bottom-0 left-0 right-0 bg-gray-50 rounded-t-2xl p-4 max-h-[80vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-between items-center pb-4 border-b mb-4">
                <h2 className="text-xl font-bold">Your Order</h2>
                <button onClick={() => setIsCartOpen(false)} className="p-1">
                  <X />
                </button>
              </div>
              <div className="space-y-6">
                <Cart {...props} />
                <BookingForm {...props} hasItems={selectedItems.length > 0} />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}