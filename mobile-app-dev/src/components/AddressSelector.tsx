import React, { useState, useRef, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents, useMap } from 'react-leaflet';
import type { LatLngTuple } from 'leaflet';
import { MapPin, Search, X, Target, Shield, Map, Crosshair, Clock, Star, Zap } from 'lucide-react';
import 'leaflet/dist/leaflet.css';

// Fix Leaflet default markers in React
import L from 'leaflet';

// Enhanced custom marker icon
let DefaultIcon = L.divIcon({
  html: `<div style="background: linear-gradient(135deg, #10B981, #3B82F6); width: 32px; height: 32px; border-radius: 50%; border: 4px solid white; box-shadow: 0 8px 25px rgba(16, 185, 129, 0.4); display: flex; align-items: center; justify-content: center; position: relative;">
    <div style="width: 12px; height: 12px; background: white; border-radius: 50%;"></div>
    <div style="position: absolute; top: -8px; right: -8px; width: 16px; height: 16px; background: #EF4444; border-radius: 50%; border: 2px solid white; display: flex; align-items: center; justify-content: center;">
      <div style="width: 6px; height: 6px; background: white; border-radius: 50%;"></div>
    </div>
  </div>`,
  iconSize: [32, 32],
  iconAnchor: [16, 16]
});

L.Marker.prototype.options.icon = DefaultIcon;

interface AddressSelectorProps {
  value: string;
  onChange: (address: string, lat?: number, lng?: number) => void;
  placeholder?: string;
  label: string;
  type?: 'pickup' | 'delivery';
  id?: string; // Add unique identifier
}

const AddressSelector: React.FC<AddressSelectorProps> = ({ 
  value, 
  onChange, 
  placeholder = "Enter address or search location", 
  label,
  type = 'pickup',
  id = 'address-selector'
}) => {
  const [isMapOpen, setIsMapOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [currentPosition, setCurrentPosition] = useState<LatLngTuple>([9.0192, 38.7525]); // Default to Addis Ababa
  const [selectedPosition, setSelectedPosition] = useState<LatLngTuple | null>(null);
  const [recentAddresses, setRecentAddresses] = useState<string[]>([]);
  const [isGettingLocation, setIsGettingLocation] = useState(false);
  const searchTimeoutRef = useRef<number | null>(null);
  
  // Reset state when modal opens/closes to prevent conflicts
  useEffect(() => {
    if (!isMapOpen) {
      setSearchQuery('');
      setSearchResults([]);
      setSelectedPosition(null);
    }
  }, [isMapOpen]);

  // Component to handle map clicks
  function LocationMarker() {
    useMapEvents({
      click(e) {
        const { lat, lng } = e.latlng;
        setSelectedPosition([lat, lng]);
        // Reverse geocoding to get address
        reverseGeocode(lat, lng);
        
        // Haptic feedback
        if (navigator.vibrate) {
          navigator.vibrate(20);
        }
      },
    });

    return selectedPosition ? (
      <Marker position={selectedPosition}>
        <Popup>
          <div className="p-2">
            <div className="font-bold text-sm">Selected Location</div>
            <div className="text-xs text-gray-500 mt-1">
              Click confirm to use this location
            </div>
          </div>
        </Popup>
      </Marker>
    ) : null;
  }

  // Component to center map on current position
  function MapCenter() {
    const map = useMap();
    
    useEffect(() => {
      if (selectedPosition) {
        map.setView(selectedPosition, 16);
      }
    }, [selectedPosition, map]);

    return null;
  }

  // Get current location
  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      setIsGettingLocation(true);
      setLoading(true);
      
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setCurrentPosition([latitude, longitude]);
          setSelectedPosition([latitude, longitude]);
          reverseGeocode(latitude, longitude);
          setLoading(false);
          setIsGettingLocation(false);
        },
        (error) => {
          console.error('Error getting location:', error);
          setLoading(false);
          setIsGettingLocation(false);
          // Fallback to Addis Ababa
          setCurrentPosition([9.0192, 38.7525]);
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 60000
        }
      );
    }
  };

  // Reverse geocoding using Nominatim
  const reverseGeocode = async (lat: number, lng: number) => {
    try {
      setLoading(true);
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&addressdetails=1&zoom=18`
      );
      const data = await response.json();
      if (data && data.display_name) {
        const address = data.display_name;
        onChange(address, lat, lng);
        
        // Add to recent addresses
        setRecentAddresses(prev => {
          const newAddresses = [address, ...prev.filter(addr => addr !== address)].slice(0, 5);
          return newAddresses;
        });
      } else {
        // Fallback if no address found
        const fallbackAddress = `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
        onChange(fallbackAddress, lat, lng);
      }
    } catch (error) {
      console.error('Reverse geocoding error:', error);
      // Fallback on error
      const fallbackAddress = `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
      onChange(fallbackAddress, lat, lng);
    } finally {
      setLoading(false);
    }
  };

  // Search for addresses
  const searchAddresses = async (query: string) => {
    if (!query.trim()) {
      setSearchResults([]);
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=8&countrycodes=et&addressdetails=1&bounded=1&viewbox=38.5,9.0,39.0,9.5`
      );
      const data = await response.json();
      setSearchResults(data || []);
    } catch (error) {
      console.error('Search error:', error);
      setSearchResults([]);
    } finally {
      setLoading(false);
    }
  };

  // Handle search input
  const handleSearchInput = (query: string) => {
    setSearchQuery(query);
    
    // Debounce search
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }
    
    searchTimeoutRef.current = window.setTimeout(() => {
      searchAddresses(query);
    }, 300);
  };

  // Select search result
  const selectSearchResult = (result: any) => {
    const lat = parseFloat(result.lat);
    const lng = parseFloat(result.lon);
    setSelectedPosition([lat, lng]);
    setCurrentPosition([lat, lng]);
    onChange(result.display_name, lat, lng);
    setSearchQuery('');
    setSearchResults([]);
    
    // Add to recent addresses
    setRecentAddresses(prev => {
      const newAddresses = [result.display_name, ...prev.filter(addr => addr !== result.display_name)].slice(0, 5);
      return newAddresses;
    });
    
    // Close modal after selection
    setTimeout(() => {
      setIsMapOpen(false);
    }, 500);
  };

  // Confirm selection
  const confirmSelection = () => {
    setIsMapOpen(false);
    // Haptic feedback
    if (navigator.vibrate) {
      navigator.vibrate(50);
    }
  };

  // Use recent address
  const useRecentAddress = (address: string) => {
    onChange(address);
    setSearchQuery('');
    setSearchResults([]);
    setIsMapOpen(false);
  };

  return (
    <div className="space-y-4">
      <label className="block text-sm font-bold text-gray-700 flex items-center space-x-2">
        <div className={`w-6 h-6 rounded-lg flex items-center justify-center ${
          type === 'pickup' 
            ? 'bg-gradient-to-br from-blue-500 to-purple-600' 
            : 'bg-gradient-to-br from-green-500 to-emerald-600'
        }`}>
          {type === 'pickup' ? <Target className="w-3 h-3 text-white" /> : <MapPin className="w-3 h-3 text-white" />}
        </div>
        <span>{label}</span>
      </label>
      
      <div className="relative">
        <div className="flex space-x-3">
          <div className="flex-1 relative">
            <input
              type="text"
              value={value}
              onChange={(e) => onChange(e.target.value)}
              placeholder={placeholder}
              className="w-full p-4 border-2 border-gray-200 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 pr-12 transition-all text-center"
              id={`${id}-input`}
            />
            <button
              type="button"
              onClick={() => setIsMapOpen(true)}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-blue-600 hover:text-blue-700 p-2 rounded-full hover:bg-blue-50 transition-colors"
            >
              <Map className="w-5 h-5" />
            </button>
          </div>
          
          <button
            type="button"
            onClick={getCurrentLocation}
            disabled={loading || isGettingLocation}
            className={`px-4 py-4 rounded-2xl disabled:opacity-50 flex items-center space-x-2 font-medium shadow-lg transition-all ${
              isGettingLocation 
                ? 'bg-gradient-to-r from-yellow-500 to-orange-600 text-white' 
                : 'bg-gradient-to-r from-green-500 to-emerald-600 text-white hover:from-green-600 hover:to-emerald-700'
            }`}
          >
            {isGettingLocation ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <Crosshair className="w-5 h-5" />
            )}
            <span className="hidden sm:inline">
              {isGettingLocation ? 'Locating...' : 'Current'}
            </span>
          </button>
        </div>
      </div>

      {/* Enhanced Map Modal */}
      {isMapOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-4xl h-[90vh] flex flex-col shadow-2xl border border-gray-100 overflow-hidden" key={`${id}-modal`}>
            {/* Enhanced Header */}
            <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-blue-50 to-purple-50">
              <div className="flex items-center space-x-3">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                  type === 'pickup' 
                    ? 'bg-gradient-to-br from-blue-500 to-purple-600' 
                    : 'bg-gradient-to-br from-green-500 to-emerald-600'
                }`}>
                  {type === 'pickup' ? <Target className="w-6 h-6 text-white" /> : <MapPin className="w-6 h-6 text-white" />}
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-900">
                    {type === 'pickup' ? 'Select Pickup Location' : 'Select Delivery Location'}
                  </h3>
                  <p className="text-sm text-gray-500">
                    {type === 'pickup' 
                      ? 'Where should we collect your items?' 
                      : 'Where should we deliver your clean clothes?'
                    }
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsMapOpen(false)}
                className="p-3 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-xl transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Enhanced Search */}
            <div className="p-6 border-b border-gray-100 bg-white">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => handleSearchInput(e.target.value)}
                  placeholder="Search for a location..."
                  className="w-full pl-12 pr-4 py-4 border-2 border-gray-200 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-center"
                />
                {loading && (
                  <div className="absolute right-4 top-1/2 transform -translate-y-1/2">
                    <div className="w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
                  </div>
                )}
              </div>

              {/* Recent Addresses */}
              {recentAddresses.length > 0 && !searchQuery && (
                <div className="mt-4">
                  <div className="flex items-center space-x-2 mb-3">
                    <Clock className="w-4 h-4 text-gray-500" />
                    <span className="text-sm font-medium text-gray-700">Recent Addresses</span>
                  </div>
                  <div className="space-y-2">
                    {recentAddresses.slice(0, 3).map((address, index) => (
                      <button
                        key={index}
                        onClick={() => useRecentAddress(address)}
                        className="w-full text-left px-4 py-3 bg-gray-50 hover:bg-blue-50 rounded-xl border border-gray-200 transition-colors"
                      >
                        <div className="flex items-start space-x-3">
                          <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                            <Star className="w-3 h-3 text-blue-600" />
                          </div>
                          <div className="flex-1">
                            <div className="text-sm font-medium text-gray-900 truncate">
                              {address}
                            </div>
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Enhanced Search Results */}
              {searchResults.length > 0 && (
                <div className="mt-4 bg-white border-2 border-gray-200 rounded-2xl shadow-xl max-h-48 overflow-y-auto">
                  {searchResults.map((result, index) => (
                    <button
                      key={index}
                      onClick={() => selectSearchResult(result)}
                      className="w-full text-left px-4 py-4 hover:bg-blue-50 border-b border-gray-100 last:border-b-0 transition-colors"
                    >
                      <div className="flex items-start space-x-3">
                        <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                          <MapPin className="w-4 h-4 text-blue-600" />
                        </div>
                        <div className="flex-1">
                          <div className="text-sm font-medium text-gray-900 truncate">
                            {result.display_name}
                          </div>
                          <div className="text-xs text-gray-500 mt-1">
                            {result.address?.city || result.address?.town || result.address?.suburb || 'Location'}
                          </div>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {/* Quick Actions */}
              <div className="mt-4 flex space-x-3">
                <button
                  onClick={getCurrentLocation}
                  disabled={loading || isGettingLocation}
                  className={`flex-1 py-3 px-4 rounded-xl font-medium transition-all flex items-center justify-center space-x-2 ${
                    isGettingLocation 
                      ? 'bg-gradient-to-r from-yellow-500 to-orange-600 text-white' 
                      : 'bg-gradient-to-r from-green-500 to-emerald-600 text-white hover:from-green-600 hover:to-emerald-700'
                  } disabled:opacity-50`}
                >
                  {isGettingLocation ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <Crosshair className="w-4 h-4" />
                  )}
                  <span>{isGettingLocation ? 'Locating...' : 'Use Current Location'}</span>
                </button>
              </div>
            </div>

            {/* Enhanced Map */}
            <div className="flex-1 relative">
              <MapContainer
                center={currentPosition}
                zoom={15}
                style={{ height: '100%', width: '100%' }}
                className="rounded-b-3xl"
                zoomControl={false}
              >
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <LocationMarker />
                <MapCenter />
              </MapContainer>

              {/* Map Controls */}
              <div className="absolute top-6 right-6 z-[1000] space-y-3">
                <button
                  onClick={getCurrentLocation}
                  disabled={loading || isGettingLocation}
                  className="w-12 h-12 bg-white rounded-xl shadow-lg border border-gray-200 flex items-center justify-center hover:bg-gray-50 transition-colors"
                >
                  {isGettingLocation ? (
                    <div className="w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <Crosshair className="w-5 h-5 text-gray-700" />
                  )}
                </button>
              </div>

              {/* Enhanced Confirm Button */}
              <div className="absolute bottom-6 right-6 z-[1000]">
                <button
                  onClick={confirmSelection}
                  disabled={!selectedPosition}
                  className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-8 py-4 rounded-2xl hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed shadow-xl font-bold transition-all flex items-center space-x-2"
                >
                  <Shield className="w-5 h-5" />
                  <span>Confirm Location</span>
                </button>
              </div>

              {/* Location Info */}
              {selectedPosition && (
                <div className="absolute top-6 left-6 z-[1000] bg-white/95 backdrop-blur-sm rounded-2xl p-4 shadow-xl border border-gray-200 max-w-xs">
                  <div className="flex items-start space-x-3">
                    <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                      {loading ? (
                        <div className="w-4 h-4 border-2 border-green-600 border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <Target className="w-4 h-4 text-green-600" />
                      )}
                    </div>
                    <div>
                      <div className="font-bold text-gray-900 text-sm">
                        {loading ? 'Getting Address...' : 'Selected Location'}
                      </div>
                      <div className="text-xs text-gray-500 mt-1">
                        Lat: {selectedPosition[0].toFixed(6)}, Lng: {selectedPosition[1].toFixed(6)}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Map Instructions */}
              <div className="absolute bottom-6 left-6 z-[1000] bg-white/95 backdrop-blur-sm rounded-2xl p-3 shadow-xl border border-gray-200 max-w-xs">
                <div className="flex items-center space-x-2">
                  <Zap className="w-4 h-4 text-blue-600" />
                  <span className="text-xs text-gray-600 font-medium">Tap on map to select location</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AddressSelector;
