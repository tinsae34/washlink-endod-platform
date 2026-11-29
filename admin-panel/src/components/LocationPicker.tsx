import React, { useState, useEffect, useRef } from 'react'
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import toast from 'react-hot-toast'
import { Search, MapPin } from 'lucide-react'

// Fix for default markers in React Leaflet
delete (L.Icon.Default.prototype as any)._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
})

interface LocationPickerProps {
  latitude?: number
  longitude?: number
  onLocationChange: (lat: number, lng: number, address?: string) => void
  height?: string
  className?: string
}

interface LocationEvent {
  latlng: {
    lat: number
    lng: number
  }
}

// Component to handle map clicks
const LocationMarker: React.FC<{
  position: [number, number] | null
  onLocationSelect: (lat: number, lng: number) => void
}> = ({ position, onLocationSelect }) => {
  useMapEvents({
    click(e: LocationEvent) {
      onLocationSelect(e.latlng.lat, e.latlng.lng)
    },
  })

  return position === null ? null : <Marker position={position} />
}

const LocationPicker: React.FC<LocationPickerProps> = ({
  latitude,
  longitude,
  onLocationChange,
  height = '400px',
  className = ''
}) => {
  const [position, setPosition] = useState<[number, number] | null>(
    latitude && longitude ? [latitude, longitude] : null
  )
  const [address, setAddress] = useState<string>('')
  const [isLoading, setIsLoading] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState<any[]>([])
  const [isSearching, setIsSearching] = useState(false)
  const mapRef = useRef<any>(null)

  // Default center (Addis Ababa, Ethiopia)
  const defaultCenter: [number, number] = [9.0320, 38.7469]
  const mapCenter = position || defaultCenter

  // Reverse geocoding to get address from coordinates
  const reverseGeocode = async (lat: number, lng: number) => {
    setIsLoading(true)
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&addressdetails=1`
      )
      const data = await response.json()
      
      if (data && data.display_name) {
        setAddress(data.display_name)
        return data.display_name
      }
    } catch (error) {
      console.error('Error fetching address:', error)
    } finally {
      setIsLoading(false)
    }
    return ''
  }

  // Handle location selection
  const handleLocationSelect = async (lat: number, lng: number) => {
    const newPosition: [number, number] = [lat, lng]
    setPosition(newPosition)
    
    const addressResult = await reverseGeocode(lat, lng)
    onLocationChange(lat, lng, addressResult)
  }

  // Get user's current location
  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      setIsLoading(true)
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords
          handleLocationSelect(latitude, longitude)
          if (mapRef.current) {
            mapRef.current.setView([latitude, longitude], 15)
          }
          setIsLoading(false)
        },
        (error) => {
          console.error('Error getting current location:', error)
          toast.error('Could not get your location. Please check your browser permissions.')
          setIsLoading(false)
        }
      )
    }
  }

  // Handle Search
  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    
    setIsSearching(true);
    try {
      // Prioritize Addis Ababa / Ethiopia context by passing viewbox or countrycodes if we wanted, 
      // but a standard query works well too.
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}`
      );
      const data = await response.json();
      setSearchResults(data);
      
      if (data && data.length === 0) {
        toast.error("Location not found");
      }
    } catch (error) {
      console.error('Error searching location:', error);
      toast.error("Error searching location");
    } finally {
      setIsSearching(false);
    }
  }

  const selectSearchResult = (result: any) => {
    const lat = parseFloat(result.lat);
    const lon = parseFloat(result.lon);
    
    if (mapRef.current) {
      mapRef.current.setView([lat, lon], 15);
    }
    
    handleLocationSelect(lat, lon);
    setSearchResults([]);
    setSearchQuery('');
  }

  // Initialize position if provided
  useEffect(() => {
    if (latitude && longitude && !position) {
      setPosition([latitude, longitude])
      reverseGeocode(latitude, longitude)
    }
  }, [latitude, longitude, position])

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Header with current location button */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-medium text-gray-700">Select Location</h3>
          <p className="text-xs text-gray-500">Click on the map to set the location</p>
        </div>
        <button
          type="button"
          onClick={getCurrentLocation}
          disabled={isLoading}
          className="px-3 py-1.5 text-xs bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1"
        >
          {isLoading ? (
            <>
              <div className="w-3 h-3 border border-white border-t-transparent rounded-full animate-spin" />
              Loading...
            </>
          ) : (
            <>
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              Use My Location
            </>
          )}
        </button>
      </div>

      {/* Search Bar */}
      <div className="relative z-[1000] mb-2">
        <form onSubmit={handleSearch} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search for a place (e.g. Bole, Addis Ababa)"
              className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <button
            type="submit"
            disabled={isSearching}
            className="px-4 py-2 bg-gray-800 text-white rounded-lg hover:bg-gray-900 text-sm font-medium disabled:opacity-50 min-w-[80px]"
          >
            {isSearching ? 'Searching...' : 'Search'}
          </button>
        </form>
        
        {/* Search Results Dropdown */}
        {searchResults.length > 0 && (
          <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-xl max-h-60 overflow-y-auto z-[2000]">
            <div className="p-2 border-b bg-gray-50 text-xs font-semibold text-gray-500 flex justify-between items-center">
              <span>Select a matching location</span>
              <button onClick={() => setSearchResults([])} className="text-gray-400 hover:text-gray-600">Close</button>
            </div>
            {searchResults.map((result, index) => (
              <div
                key={index}
                onClick={() => selectSearchResult(result)}
                className="p-3 hover:bg-blue-50 cursor-pointer border-b last:border-b-0 text-sm flex items-start gap-2"
              >
                <MapPin size={16} className="text-blue-500 mt-0.5 shrink-0" />
                <span className="line-clamp-2">{result.display_name}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Map Container */}
      <div className="border border-gray-300 rounded-lg overflow-hidden shadow-sm">
        <MapContainer
          center={mapCenter}
          zoom={13}
          style={{ height }}
          ref={mapRef}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <LocationMarker
            position={position}
            onLocationSelect={handleLocationSelect}
          />
        </MapContainer>
      </div>

      {/* Selected coordinates display */}
      {position && (
        <div className="bg-gray-50 p-3 rounded-lg space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-gray-700">Selected Coordinates:</span>
            <span className="text-xs text-gray-500">
              {position[0].toFixed(6)}, {position[1].toFixed(6)}
            </span>
          </div>
          {address && (
            <div className="text-sm text-gray-600">
              <strong>Address:</strong> {address}
            </div>
          )}
        </div>
      )}

      {/* Instructions */}
      <div className="text-xs text-gray-500 bg-blue-50 p-2 rounded">
        <strong>Instructions:</strong>
        <ul className="list-disc list-inside mt-1 space-y-1">
          <li>Search for a place using the search bar above</li>
          <li>Click anywhere on the map to set the provider's location</li>
          <li>Use "Use My Location" to automatically detect your current position</li>
          <li>The address will be automatically filled based on the selected coordinates</li>
        </ul>
      </div>
    </div>
  )
}

export default LocationPicker 