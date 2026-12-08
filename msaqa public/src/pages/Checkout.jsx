import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, CreditCard, CheckCircle, ExternalLink, AlertCircle, Loader, X, Search, Map, LocateFixed } from 'lucide-react'; // Import LocateFixed icon
import { useApp } from '../context/AppContext';
import { orderAPI } from '../services/api';

// Import Leaflet and CSS
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for missing icons in Leaflet
import 'leaflet/dist/images/marker-icon.png';
import 'leaflet/dist/images/marker-shadow.png';

const Checkout = () => {
  const { cart, user, dispatch } = useApp();
  const navigate = useNavigate();
  const [showMapModal, setShowMapModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [mapCenter, setMapCenter] = useState([9.0765, 38.7595]); // Addis Ababa coordinates
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [mapMarkers, setMapMarkers] = useState([]);
  const [isLoadingLocations, setIsLoadingLocations] = useState(false);
  const [mapError, setMapError] = useState(null);
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);

  const [formData, setFormData] = useState({
    address: '',
    deliveryNotes: '',
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [paymentStep, setPaymentStep] = useState('details'); // 'details' | 'processing' | 'redirect'
  const [paymentUrl, setPaymentUrl] = useState(null);
  const [orderData, setOrderData] = useState(null);
  const [autoRedirectFailed, setAutoRedirectFailed] = useState(false);

  // Initialize map when modal opens
  useEffect(() => {
    if (showMapModal && !mapInstanceRef.current) {
      initializeMap();
    }

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [showMapModal]);

  const initializeMap = () => {
    try {
      if (!mapRef.current) return;

      // Create map instance
      const map = L.map(mapRef.current, {
        center: mapCenter,
        zoom: 14,
        scrollWheelZoom: true,
        touchZoom: true,
        doubleClickZoom: true,
        boxZoom: true,
        dragging: true,
        attributionControl: false
      });

      // Add tile layer
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 19,
      }).addTo(map);

      // Add markers
      addMarkersToMap(map);

      // Add click event listener
      map.on('click', (e) => {
        const latlng = e.latlng;
        console.log('Clicked on:', latlng);
        // You can add functionality here to reverse geocode and set a marker on click
      });

      mapInstanceRef.current = map;
    } catch (error) {
      console.error('Failed to initialize map:', error);
      setMapError('Failed to load map. Please try again.');
    }
  };

  const addMarkersToMap = (map) => {
    // Clear existing markers
    if (mapInstanceRef.current) {
      map.eachLayer((layer) => {
        if (layer instanceof L.Marker) {
          map.removeLayer(layer);
        }
      });
    }

    // Add new markers
    mapMarkers.forEach(marker => {
      const markerIcon = L.divIcon({
        className: 'custom-marker',
        html: `<div class="w-4 h-4 bg-blue-500 rounded-full flex items-center justify-center">
                 <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                   <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                   <circle cx="12" cy="10" r="3"></circle>
                 </svg>
               </div>`,
        iconSize: [24, 24],
        iconAnchor: [12, 24]
      });

      L.marker([marker.lat, marker.lon], { icon: markerIcon })
        .addTo(map)
        .on('click', () => handleMarkerClick(marker));
    });
  };

  const handleMarkerClick = (location) => {
    setSelectedLocation(location);
    if (mapInstanceRef.current) {
      mapInstanceRef.current.setView([location.lat, location.lon], 16);
    }
  };

  // Handle input changes for form fields
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  // Open map modal for location selection
  const openMapModal = () => {
    setShowMapModal(true);
    setSelectedLocation(null);
    setSearchQuery('');
    setMapError(null);
    setMapMarkers([]);
  };

  // Close map modal
  const closeMapModal = () => {
    setShowMapModal(false);
    setSelectedLocation(null);
    setSearchQuery('');
    setMapError(null);
    setMapMarkers([]);
    if (mapInstanceRef.current) {
      mapInstanceRef.current.remove();
      mapInstanceRef.current = null;
    }
  };

  // Search locations using OpenStreetMap Nominatim API
  const searchLocations = async () => {
    if (!searchQuery.trim()) return;

    setIsLoadingLocations(true);
    setMapError(null);

    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}&addressdetails=1&limit=10`
      );

      if (!response.ok) {
        throw new Error('Search failed');
      }

      const data = await response.json();
      const formattedLocations = data.map(item => ({
        id: item.place_id,
        name: item.name,
        display_name: item.display_name,
        lat: parseFloat(item.lat),
        lon: parseFloat(item.lon),
        address: item.address || {}
      }));

      setMapMarkers(formattedLocations);

      if (formattedLocations.length > 0) {
        setMapCenter([formattedLocations[0].lat, formattedLocations[0].lon]);
        if (mapInstanceRef.current) {
          mapInstanceRef.current.setView([formattedLocations[0].lat, formattedLocations[0].lon], 14);
        }
      }
    } catch (error) {
      setMapError('Failed to search locations. Please try again.');
      console.error('Search error:', error);
    } finally {
      setIsLoadingLocations(false);
    }
  };

  // *** START: Added functionality to get current location ***
  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      setIsLoadingLocations(true);
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          setMapCenter([latitude, longitude]);
          if (mapInstanceRef.current) {
            mapInstanceRef.current.setView([latitude, longitude], 16);
          }

          // Reverse geocode to get address details
          try {
            const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`);
            const data = await response.json();
            const location = {
              id: data.place_id,
              name: data.display_name.split(',')[0],
              display_name: data.display_name,
              lat: latitude,
              lon: longitude,
              address: data.address || {}
            };
            setMapMarkers([location]);
            setSelectedLocation(location);
          } catch (error) {
            setMapError('Failed to get location details.');
          } finally {
            setIsLoadingLocations(false);
          }
        },
        (error) => {
          setMapError('Unable to retrieve your location. Please enable location services.');
          setIsLoadingLocations(false);
        }
      );
    } else {
      setMapError('Geolocation is not supported by your browser.');
    }
  };
  // *** END: Added functionality to get current location ***

  // Handle search on Enter key
  const handleSearchKeyPress = (e) => {
    if (e.key === 'Enter') {
      searchLocations();
    }
  };

  // Confirm selected location
  const confirmLocation = () => {
    if (selectedLocation) {
      setFormData({
        ...formData,
        address: selectedLocation.display_name
      });
      closeMapModal();
    }
  };

  // Form validation
  const validateForm = () => {
    const newErrors = {};

    if (!formData.address.trim()) {
      newErrors.address = 'Delivery address is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Get total price
  const getTotalPrice = () => {
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    // Validate user authentication
    if (!user || !user._id) {
      dispatch({
        type: 'SET_ERROR',
        payload: 'Please login or register to place an order.'
      });
      return;
    }

    setLoading(true);
    setPaymentStep('processing');

    try {
      // Create the order with Chapa payment integration
      const orderData = {
        user: user._id,
        items: cart.map(item => ({
          menu: item._id,
          quantity: item.quantity
        })),
        address: formData.address,
        deliveryNotes: formData.deliveryNotes
      };

      console.log('📝 Creating order with Chapa payment:', orderData);
      const response = await orderAPI.createOrder(orderData);

      if (response.data.success && response.data.payment_url) {
        // Store order data for later reference
        setOrderData(response.data.order);
        setPaymentUrl(response.data.payment_url);
        setPaymentStep('redirect');

        // Clear cart since order is created (payment pending)
        dispatch({ type: 'CLEAR_CART' });
      } else {
        throw new Error(response.data.message || 'Failed to initialize payment');
      }

    } catch (error) {
      console.error('❌ Order creation failed:', error);
      const errorMessage = error.response?.data?.message || 'Failed to place order';
      dispatch({ type: 'SET_ERROR', payload: errorMessage });
      setPaymentStep('details');
    } finally {
      setLoading(false);
    }
  };

  // Handle Pay Now button
  const handlePayNow = () => {
    if (paymentUrl) {
      // Redirect to Chapa payment page
      window.location.href = paymentUrl;
    }
  };

  // Handle retry order
  const handleRetryOrder = () => {
    setPaymentStep('details');
    setPaymentUrl(null);
    setOrderData(null);
    setErrors({});
    setAutoRedirectFailed(false);
  };

  // Handle automatic redirect to Chapa payment page
  useEffect(() => {
    if (paymentStep === 'redirect' && paymentUrl && !autoRedirectFailed) {
      // Attempt auto-redirect
      const timer = setTimeout(() => {
        try {
          window.location.href = paymentUrl;
        } catch (err) {
          // If redirect fails, show fallback button
          setAutoRedirectFailed(true);
        }
      }, 1000); // Small delay to ensure UI updates

      return () => clearTimeout(timer);
    }
  }, [paymentStep, paymentUrl, autoRedirectFailed]);

  // Render different UI based on payment step
  if (paymentStep === 'redirect') {
    return (
      <div className="p-4 space-y-6">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-white">Payment Ready</h2>
          <p className="text-orange-200">Your order has been created successfully</p>
        </div>

        <div className="card bg-green-50 border-green-200">
          <div className="text-center space-y-4">
            <CheckCircle size={60} className="text-green-500 mx-auto" />
            <div>
              <h3 className="text-lg font-semibold text-green-800">Order Created!</h3>
              <p className="text-green-700 text-sm">
                Order ID: {orderData?._id}
              </p>
            </div>
          </div>
        </div>

        <div className="card">
          <h3 className="text-lg font-semibold text-white mb-4">Payment Details</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span>Amount to Pay:</span>
              <span className="font-semibold">{orderData?.totalAmount} ETB</span>
            </div>
            <div className="flex justify-between">
              <span>Payment Method:</span>
              <span>Chapa (Mobile Money, Bank, Card)</span>
            </div>
          </div>
        </div>

        <div className="card bg-blue-50 border-blue-200">
          <div className="flex items-start space-x-3">
            <AlertCircle size={20} className="text-blue-500 mt-0.5" />
            <div>
              <h4 className="font-medium text-blue-800 mb-2">Next Steps</h4>
              <ul className="text-blue-700 text-sm space-y-1">
                <li>• You'll be redirected to Chapa payment page automatically</li>
                <li>• Complete payment using your preferred method</li>
                <li>• You'll be redirected back after payment</li>
                <li>• Your order will be automatically confirmed</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          {autoRedirectFailed ? (
            <button
              onClick={handlePayNow}
              className="w-full btn-primary flex items-center justify-center space-x-2"
            >
              <CreditCard size={20} />
              <span>Pay Now with Chapa</span>
              <ExternalLink size={16} />
            </button>
          ) : (
            <div className="card bg-yellow-50 border-yellow-200">
              <div className="flex items-center justify-center space-x-2 py-3">
                <Loader size={20} className="animate-spin text-yellow-500" />
                <span className="text-yellow-700">Redirecting to payment page...</span>
              </div>
            </div>
          )}

          <button
            onClick={handleRetryOrder}
            className="w-full btn-secondary"
          >
            Back to Edit Order
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 space-y-6">
      {/* Header */}
      <div className="text-center">
        <h2 className="text-2xl font-bold text-white">Checkout</h2>
        <p className="text-orange-200">Complete your order details</p>
      </div>

      {paymentStep === 'processing' && (
        <div className="card bg-blue-50 border-blue-200">
          <div className="flex items-center justify-center space-x-3 py-4">
            <Loader size={24} className="animate-spin text-blue-500" />
            <span className="text-blue-700 font-medium">Creating your order...</span>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Delivery Address */}
        <div className="card">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
            <MapPin size={20} className="mr-2 text-orange-500" />
            Delivery Information
          </h3>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-orange-200 mb-2">
                Delivery Address *
              </label>
              <div className="relative">
                <textarea
                  name="address"
                  value={formData.address}
                  onChange={handleInputChange}
                  placeholder="Enter your complete delivery address..."
                  rows="3"
                  className={`input-field resize-none w-full ${errors.address ? 'border-red-500' : ''}`}
                  required
                  disabled={paymentStep === 'processing'}
                />
                <button
                  type="button"
                  onClick={openMapModal}
                  className="absolute right-2 top-2 p-2 text-gray-500 hover:text-gray-700"
                  title="Select location on map"
                >
                  <Map size={20} />
                </button>
              </div>
              {errors.address && (
                <p className="text-red-500 text-sm mt-1">{errors.address}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-orange-200 mb-2">
                Delivery Notes (Optional)
              </label>
              <textarea
                name="deliveryNotes"
                value={formData.deliveryNotes}
                onChange={handleInputChange}
                placeholder="Any special instructions for delivery..."
                rows="2"
                className="input-field resize-none"
                disabled={paymentStep === 'processing'}
              />
            </div>
          </div>
        </div>

        {/* Payment Information */}
        <div className="card bg-orange-50 border-orange-200">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
            <CreditCard size={20} className="mr-2 text-orange-500" />
            Payment Method
          </h3>

          <div className="space-y-3">
            <div className="flex items-center space-x-3 p-3 bg-black rounded-lg border">
              <div className="w-12 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded flex items-center justify-center text-white text-xs font-bold">
                CHAPA
              </div>
              <div className="flex-1">
                <div className="font-medium text-white">Chapa Payment Gateway</div>
                <div className="text-sm text-orange-200">Mobile Money • Bank Transfer • Cards</div>
              </div>
              <CheckCircle size={20} className="text-orange-500" />
            </div>
          </div>

          <div className="mt-4 p-3 bg-black rounded-lg border-l-4 border-orange-400">
            <p className="text-sm text-gray-700">
              <strong>Secure Payment:</strong> You'll be redirected to Chapa's secure payment page
              where you can pay using mobile money (Telebirr, CBE Birr), bank transfer, or cards.
            </p>
          </div>
        </div>

        {/* Order Summary */}
        <div className="card bg-gray-50">
          <h3 className="text-lg font-semibold text-white mb-4">Order Summary</h3>

          <div className="space-y-2 mb-4">
            {cart.map((item) => (
              <div key={item._id} className="flex justify-between text-sm">
                <span>{item.quantity}x {item.name}</span>
                <span>{(item.price * item.quantity).toFixed(2)} ETB</span>
              </div>
            ))}
          </div>

          <div className="border-t pt-2">
            <div className="flex justify-between text-lg font-bold">
              <span>Total Amount</span>
              <span className="text-orange-500">{getTotalPrice().toFixed(2)} ETB</span>
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading || paymentStep === 'processing'}
          className="w-full btn-primary flex items-center justify-center space-x-2"
        >
          {loading || paymentStep === 'processing' ? (
            <>
              <Loader size={20} className="animate-spin" />
              <span>Creating Order...</span>
            </>
          ) : (
            <>
              <CheckCircle size={20} />
              <span>Continue to Payment</span>
            </>
          )}
        </button>
      </form>

      {/* Map Modal */}
      {showMapModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-black rounded-lg w-full max-w-4xl max-h-[90vh] flex flex-col">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-4 border-b">
              <h3 className="text-lg font-semibold text-white">Select Delivery Location</h3>
              <button
                onClick={closeMapModal}
                className="p-1 rounded-full hover:bg-gray-100"
              >
                <X size={24} />
              </button>
            </div>

            {/* Search Bar */}
            <div className="p-4 border-b">
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Search size={20} className="text-gray-400" />
                </div>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyPress={handleSearchKeyPress}
                  placeholder="Search for places..."
                  className="w-full pl-10 pr-20 py-2 border border-orange-500/30 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 bg-black text-white"
                />
                <div className="absolute inset-y-0 right-0 flex items-center">
                  {/* *** START: Added current location button *** */}
                  <button
                    onClick={getCurrentLocation}
                    disabled={isLoadingLocations}
                    className="p-2 text-gray-500 hover:text-orange-500"
                    title="Get current location"
                  >
                    <LocateFixed size={20} />
                  </button>
                  {/* *** END: Added current location button *** */}
                  <button
                    onClick={searchLocations}
                    disabled={isLoadingLocations}
                    className="pr-3 flex items-center text-orange-500 hover:text-orange-600"
                  >
                    {isLoadingLocations ? (
                      <Loader size={20} className="animate-spin" />
                    ) : (
                      <Search size={20} />
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* Map Container */}
            <div className="flex-1 flex flex-col md:flex-row">
              {/* Map Area */}
              <div className="flex-1 relative bg-gray-100">
                <div ref={mapRef} className="w-full h-64 md:h-full bg-gray-200" />
              </div>

              {/* Search Results Sidebar */}
              <div className="w-full md:w-80 border-l bg-gray-50 overflow-y-auto">
                <div className="p-4">
                  <h4 className="font-medium text-white mb-2">Search Results</h4>

                  {mapError && (
                    <div className="mb-4 p-3 bg-red-50 text-red-700 rounded text-sm">
                      {mapError}
                    </div>
                  )}

                  {isLoadingLocations ? (
                    <div className="flex items-center justify-center py-8">
                      <Loader size={24} className="animate-spin text-gray-500" />
                    </div>
                  ) : mapMarkers.length > 0 ? (
                    <div className="space-y-2">
                      {mapMarkers.map((location) => (
                        <div
                          key={location.id}
                          className={`p-3 rounded-lg cursor-pointer transition-colors ${selectedLocation?.id === location.id
                            ? 'bg-orange-100 border-l-4 border-orange-500'
                            : 'bg-black border border-orange-500/30 hover:bg-gray-900'
                            }`}
                          onClick={() => handleMarkerClick(location)}
                        >
                          <div className="font-medium text-white truncate">
                            {location.name || location.display_name}
                          </div>
                          <div className="text-sm text-orange-200 truncate">
                            {location.address?.road || location.address?.city || 'Location'}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : searchQuery ? (
                    <div className="py-8 text-center text-gray-500">
                      No results found for "{searchQuery}"
                    </div>
                  ) : (
                    <div className="py-8 text-center text-gray-500">
                      Enter a location to search or use your current location
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t flex justify-end space-x-3">
              <button
                onClick={closeMapModal}
                className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg"
              >
                Cancel
              </button>
              <button
                onClick={confirmLocation}
                disabled={!selectedLocation}
                className={`px-4 py-2 rounded-lg ${selectedLocation
                  ? 'bg-orange-500 text-white hover:bg-orange-600'
                  : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  }`}
              >
                Select Location
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Checkout;