"use client"

import type React from "react" // 'type React' is okay if only using types from default import
import { useState, useRef, useEffect } from "react"
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from "react-leaflet" // Added useMapEvents
import "leaflet/dist/leaflet.css"
import L, { type LeafletMouseEvent } from "leaflet" // Imported LeafletMouseEvent
import { Search, MapPin, Navigation, X } from "lucide-react"

// Fix for default marker icons in Leaflet
// This part is standard and correct
if (L.Icon.Default.prototype) {
  delete L.Icon.Default.prototype._getIconUrl
}

L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
})

interface ServiceProviderData {

  first_name: string
  last_name: string
  middle_name: string
  email: string
  date_of_birth: string // Changed to string to match input type="date" value
  washing_machine: boolean
  phone_number: string
  address: string
  nearby_condominum: string // Corrected: removed space before colon
  longitude: number | string
  latitude: number | string
}

interface SearchResult {
  display_name: string
  lat: string
  lon: string
  place_id: string
}

// --- Localization ---
// For a real application, consider using a library like react-i18next
// Also, ensure your project includes a font that supports Amharic characters well.
// Add to your global CSS, for example:
// body { font-family: 'Noto Sans Ethiopic', 'Nyala', sans-serif; }

const translations = {
  en: {
    pageTitle: "Service Provider Registration",
    pageSubtitle: "Join our platform to connect with customers",
    toggleToAmharic: "አማርኛ",
    toggleToEnglish: "English",
    // Form Labels
    firstName: "First Name",
    lastName: "Last Name",
    middleName: "Middle Name (Optional)",
    dateOfBirth: "Date of Birth",
    hasWashingMachine: "I have a washing machine",
    emailAddress: "Email Address",
    phoneNumber: "Phone Number",
    businessAddress: "Business Address",
    nearbyCondominium: "Nearby Condominium/Landmark", // Corrected text
    locationCoordinates: "Location Coordinates",
    latitude: "Latitude",
    longitude: "Longitude",
    // Placeholders
    placeholderBusinessName: "Your business name",
    placeholderFirstName: "John",
    placeholderLastName: "Doe",
    placeholderMiddleName: "Optional",
    placeholderEmail: "your@email.com",
    placeholderPhone: "+1234567890",
    placeholderAddress: "Street, City, Country",
    placeholderNearbyCondo: "E.g., Bole Medhanealem Area",
    placeholderLatitude: "e.g. 9.02497",
    placeholderLongitude: "e.g. 38.74689",
    // Buttons
    selectOnMap: "Select on Map",
    currentLocation: "Current Location",
    registerNow: "Register Now",
    processing: "Processing...",
    confirmLocation: "Confirm Location",
    // Map Modal
    mapModalTitle: "Select Location on Map",
    mapSearchPlaceholder: "Search for a location...",
    mapSelectedLocation: "Selected Location",
    // Messages
    detectingLocation: "Detecting your location...",
    locationCaptured: "Location captured successfully!",
    locationAccessDenied: "Location access denied. Please enable permissions or select manually.",
    locationAccessFailed: "Failed to get location. Please try again.",
    geolocationNotSupported: "Geolocation not supported by your browser.",
    registrationSuccess: "Registration successful!",
    registrationFailed: "Registration failed. Please try again.",
    networkError: "Network error. Please check your connection.",
  },
  am: {
    pageTitle: "የአገልግሎት ሰጪ ምዝገባ",
    pageSubtitle: "ደንበኞችን ለማግኘት የእኛን መድረክ ይቀላቀሉ",
    toggleToAmharic: "አማርኛ",
    toggleToEnglish: "English",
    // Form Labels
    firstName: "የመጀመሪያ ስም",
    lastName: "የአባት ስም",
    middleName: "የአያት ስም (ካለ)",
    dateOfBirth: "የትውልድ ቀን",
    hasWashingMachine: "የልብስ ማጠቢያ ማሽን አለኝ",
    emailAddress: "ኢሜል አድራሻ",
    phoneNumber: "ስልክ ቁጥር",
    businessAddress: "የንግድ አድራሻ",
    nearbyCondominium: "አቅራቢያ የሚገኝ ኮንዶሚኒየም/የታወቀ ቦታ",
    locationCoordinates: "የቦታ መጋጠሚያዎች",
    latitude: "ላቲቲዩድ",
    longitude: "ሎንጊቲዩድ",
    // Placeholders
    placeholderBusinessName: "የንግድዎ ስም",
    placeholderFirstName: "ለምሳሌ አበበ",
    placeholderLastName: "ለምሳሌ ከበደ",
    placeholderMiddleName: "ካለ",
    placeholderEmail: "your@email.com",
    placeholderPhone: "+2519...",
    placeholderAddress: "ጎዳና, ከተማ, ሀገር",
    placeholderNearbyCondo: "ለምሳሌ ቦሌ መድኃኔዓለም አካባቢ",
    placeholderLatitude: "ለምሳሌ 9.02497",
    placeholderLongitude: "ለምሳሌ 38.74689",
    // Buttons
    selectOnMap: "ካርታ ላይ ይምረጡ",
    currentLocation: "አሁን ያለሁበት ቦታ",
    registerNow: "አሁኑኑ ይመዝገቡ",
    processing: "በሂደት ላይ ነው...",
    confirmLocation: "ቦታውን ያረጋግጡ",
    // Map Modal
    mapModalTitle: "ካርታ ላይ ቦታ ይምረጡ",
    mapSearchPlaceholder: "ቦታ ይፈልጉ...",
    mapSelectedLocation: "የተመረጠ ቦታ",
    // Messages
    detectingLocation: "ቦታዎ እየተገኘ ነው...",
    locationCaptured: "ቦታዎ በተሳካ ሁኔታ ተገኝቷል!",
    locationAccessDenied: "የቦታ መዳረሻ ተከልክሏል። እባክዎ ፈቃዶችን አንቃ ወይም በእጅ ይምረጡ።",
    locationAccessFailed: "ቦታውን ማግኘት አልተቻለም። እባክዎ እንደገና ይሞክሩ።",
    geolocationNotSupported: "የቦታ መገኛ በአሳሽዎ አይደገፍም።",
    registrationSuccess: "ምዝገባው ተሳክቷል!",
    registrationFailed: "ምዝገባው አልተሳካም። እባክዎ እንደገና ይሞክሩ።",
    networkError: "የኔትዎርክ ስህተት። እባክዎ ግንኙነትዎን ያረጋግጡ።",
  },
}

export default function ServiceProviderRegister() {
  const [language, setLanguage] = useState<"en" | "am">("en")
  const t = (key: keyof (typeof translations)["en"]) => {
    return translations[language][key] || translations["en"][key] || key
  }

  const [formData, setFormData] = useState<ServiceProviderData>({
    first_name: "",
    last_name: "",
    middle_name: "",
    email: "",
    phone_number: "",
    address: "",
    nearby_condominum: "", // Corrected: matches interface and input name
    date_of_birth: "", // Stays as string
    washing_machine: false,
    longitude: "",
    latitude: "",
  })

  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null)
  const [showMapModal, setShowMapModal] = useState(false)
  // Default to Addis Ababa, Ethiopia
  const [mapLocation, setMapLocation] = useState({ lat: 9.02497, lng: 38.74689 })
  const [searchQuery, setSearchQuery] = useState("")
  const [searchResults, setSearchResults] = useState<SearchResult[]>([])
  const [searchLoading, setSearchLoading] = useState(false)
  const mapRef = useRef<L.Map | null>(null)

  const searchLocation = async (query: string) => {
    if (!query.trim()) {
      setSearchResults([])
      return
    }
    setSearchLoading(true)
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=5&accept-language=${language}`, // Added language to search
      )
      const results = await response.json()
      setSearchResults(results)
    } catch (error) {
      console.error("Search error:", error)
      setSearchResults([])
      // Consider setting a user-facing error message here
    } finally {
      setSearchLoading(false)
    }
  }

  const handleSearchSelect = (result: SearchResult) => {
    const lat = Number.parseFloat(result.lat)
    const lng = Number.parseFloat(result.lon)
    setMapLocation({ lat, lng })
    setFormData((prev) => ({
      ...prev,
      latitude: lat,
      longitude: lng,
    }))
    setSearchQuery(result.display_name) // Show selected full name in search bar
    setSearchResults([])

    if (mapRef.current) {
      mapRef.current.setView([lat, lng], 15)
    }
  }

  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      setMessage({ type: "error", text: t("geolocationNotSupported") })
      return
    }
    setMessage({ type: "success", text: t("detectingLocation") })
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude
        const lng = position.coords.longitude
        setFormData((prev) => ({
          ...prev,
          latitude: lat,
          longitude: lng,
        }))
        setMapLocation({ lat, lng })
        setMessage({ type: "success", text: t("locationCaptured") })
        if (mapRef.current) { // Also update map view if modal is open
            mapRef.current.setView([lat, lng], 15);
        }
      },
      (error) => {
        setMessage({
          type: "error",
          text: error.message.includes("denied")
            ? t("locationAccessDenied")
            : t("locationAccessFailed"),
        })
      },
    )
  }

  const handleMapClick = (e: LeafletMouseEvent) => { // Corrected type
    const { lat, lng } = e.latlng
    setFormData((prev) => ({
      ...prev,
      latitude: lat,
      longitude: lng,
    }))
    setMapLocation({ lat, lng })
  }

  // Component to handle map events using the hook
  function MapEventsHandler() {
    useMapEvents({
      click: handleMapClick,
    });
    return null;
  }


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setMessage(null) // Clear previous messages

    try {
      const response = await fetch("https://api.washlinnk.com/service-provider/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          latitude: Number(formData.latitude), // Ensure conversion to number
          longitude: Number(formData.longitude), // Ensure conversion to number
        }),
      })

      if (response.ok) {
        setMessage({ type: "success", text: t("registrationSuccess") })
        setFormData({ // Reset form
          name: "", first_name: "", last_name: "", middle_name: "",
          date_of_birth: "", washing_machine: false, email: "",
          phone_number: "", address: "", nearby_condominum: "",
          longitude: "", latitude: "",
        })
        setSearchQuery("") // Reset search query if map was used
      } else {
        const errorData = await response.json().catch(() => null) // Handle non-JSON error response
        setMessage({ type: "error", text: errorData?.message || t("registrationFailed") })
      }
    } catch (err) {
      setMessage({ type: "error", text: t("networkError") })
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchQuery && showMapModal) { // Only search if modal is open
        searchLocation(searchQuery)
      }
    }, 500)
    return () => clearTimeout(timer)
  }, [searchQuery, showMapModal, language]) // Added language to dependencies for Nominatim

  const toggleLanguage = () => {
    setLanguage(prevLang => prevLang === 'en' ? 'am' : 'en');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-400 via-blue-400 to-blue-500">
      {/* Header Section */}
      <div className="bg-white/10 backdrop-blur-sm border-b border-white/20">
        <div className="container mx-auto px-4 py-6">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="text-center lg:text-left">
              <h1 className="text-2xl lg:text-4xl font-bold bg-gradient-to-r from-white to-blue-100 bg-clip-text text-transparent">
                {t("pageTitle")}
              </h1>
              <p className="text-white/90 mt-2 text-sm lg:text-base">{t("pageSubtitle")}</p>
            </div>
            <button
              onClick={toggleLanguage}
              className="lg:self-start px-6 py-3 bg-white/20 backdrop-blur-sm text-white rounded-xl hover:bg-white/30 transition-all duration-300 border border-white/30 hover:border-white/50 text-sm font-medium"
            >
              {language === 'en' ? t('toggleToAmharic') : t('toggleToEnglish')}
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-7xl mx-auto">
          {/* Message Display */}
          {message && (
            <div className="mb-6 max-w-2xl mx-auto">
              <div
                className={`p-4 rounded-2xl flex items-start shadow-lg backdrop-blur-sm ${
                  message.type === "success" 
                    ? "bg-green-500/20 text-green-100 border border-green-400/30" 
                    : "bg-red-500/20 text-red-100 border border-red-400/30"
                }`}
              >
                <div className={`mt-0.5 mr-3 ${message.type === "success" ? "text-green-300" : "text-red-300"}`}>
                  {message.type === "success" ? (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  ) : (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  )}
                </div>
                <div className="flex-1 text-sm lg:text-base">{message.text}</div>
              </div>
            </div>
          )}

          {/* Form Container */}
          <div className="bg-white/95 backdrop-blur-md rounded-3xl shadow-2xl border border-white/20 overflow-hidden">
            <form onSubmit={handleSubmit} className="p-6 lg:p-8">
              {/* Personal Information Section */}
              <div className="mb-8">
                <h2 className="text-xl lg:text-2xl font-bold text-gray-800 mb-6 flex items-center">
                  <div className="w-8 h-8 bg-gradient-to-r from-green-500 to-blue-500 rounded-lg flex items-center justify-center text-white text-sm font-bold mr-3">
                    1
                  </div>
                  Personal Information
                </h2>
                
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">{t("firstName")}</label>
                      <input 
                        type="text" 
                        name="first_name" 
                        value={formData.first_name} 
                        onChange={handleChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 bg-white/80 backdrop-blur-sm"
                        placeholder={t("placeholderFirstName")} 
                        required 
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">{t("lastName")}</label>
                      <input 
                        type="text" 
                        name="last_name" 
                        value={formData.last_name} 
                        onChange={handleChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 bg-white/80 backdrop-blur-sm"
                        placeholder={t("placeholderLastName")} 
                        required 
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">{t("middleName")}</label>
                      <input 
                        type="text" 
                        name="middle_name" 
                        value={formData.middle_name} 
                        onChange={handleChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 bg-white/80 backdrop-blur-sm"
                        placeholder={t("placeholderMiddleName")} 
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">{t("dateOfBirth")}</label>
                      <input 
                        type="date" 
                        name="date_of_birth" 
                        value={formData.date_of_birth} 
                        onChange={handleChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 bg-white/80 backdrop-blur-sm"
                        required 
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">{t("emailAddress")}</label>
                      <input 
                        type="email" 
                        name="email" 
                        value={formData.email} 
                        onChange={handleChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 bg-white/80 backdrop-blur-sm"
                        placeholder={t("placeholderEmail")} 
                        required 
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">{t("phoneNumber")}</label>
                      <input 
                        type="tel" 
                        name="phone_number" 
                        value={formData.phone_number} 
                        onChange={handleChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 bg-white/80 backdrop-blur-sm"
                        placeholder={t("placeholderPhone")} 
                        required 
                      />
                    </div>
                  </div>
                </div>
                
                <div className="mt-6 flex items-center p-4 bg-blue-50 rounded-xl border border-blue-200">
                  <input 
                    type="checkbox" 
                    name="washing_machine" 
                    checked={formData.washing_machine}
                    onChange={(e) => setFormData({ ...formData, washing_machine: e.target.checked })}
                    className="h-5 w-5 text-blue-600 border-gray-300 rounded focus:ring-blue-500 transition" 
                  />
                  <label className="ml-3 text-sm lg:text-base text-gray-700 font-medium">{t("hasWashingMachine")}</label>
                </div>
              </div>

              {/* Business Information Section */}
              <div className="mb-8">
                <h2 className="text-xl lg:text-2xl font-bold text-gray-800 mb-6 flex items-center">
                  <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-green-500 rounded-lg flex items-center justify-center text-white text-sm font-bold mr-3">
                    2
                  </div>
                  Business Information
                </h2>
                
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">{t("businessAddress")}</label>
                    <input 
                      type="text" 
                      name="address" 
                      value={formData.address} 
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 bg-white/80 backdrop-blur-sm"
                      placeholder={t("placeholderAddress")} 
                      required 
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">{t("nearbyCondominium")}</label>
                    <input 
                      type="text" 
                      name="nearby_condominum" 
                      value={formData.nearby_condominum} 
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 bg-white/80 backdrop-blur-sm"
                      placeholder={t("placeholderNearbyCondo")} 
                      required 
                    />
                  </div>
                </div>
              </div>

              {/* Location Section */}
              <div className="mb-8">
                <h2 className="text-xl lg:text-2xl font-bold text-gray-800 mb-6 flex items-center">
                  <div className="w-8 h-8 bg-gradient-to-r from-green-500 to-blue-600 rounded-lg flex items-center justify-center text-white text-sm font-bold mr-3">
                    3
                  </div>
                  Location Setup
                </h2>
                
                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-3">{t("locationCoordinates")}</label>
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                      <button 
                        type="button" 
                        onClick={() => {
                          if (formData.latitude && formData.longitude) {
                            setMapLocation({ lat: Number(formData.latitude), lng: Number(formData.longitude) })
                          }
                          setShowMapModal(true)
                        }}
                        className="flex items-center justify-center px-6 py-4 bg-gradient-to-r from-blue-500 to-green-500 text-white rounded-xl hover:from-blue-600 hover:to-green-600 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105"
                      >
                        <MapPin className="w-5 h-5 mr-3" /> 
                        {t("selectOnMap")}
                      </button>
                      <button 
                        type="button" 
                        onClick={getCurrentLocation}
                        className="flex items-center justify-center px-6 py-4 bg-gradient-to-r from-green-500 to-blue-500 text-white rounded-xl hover:from-green-600 hover:to-blue-600 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105"
                      >
                        <Navigation className="w-5 h-5 mr-3" /> 
                        {t("currentLocation")}
                      </button>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">{t("latitude")}</label>
                      <input 
                        type="number" 
                        step="0.000001" 
                        name="latitude" 
                        value={formData.latitude} 
                        onChange={handleChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 bg-white/80 backdrop-blur-sm"
                        placeholder={t("placeholderLatitude")} 
                        required 
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">{t("longitude")}</label>
                      <input 
                        type="number" 
                        step="0.000001" 
                        name="longitude" 
                        value={formData.longitude} 
                        onChange={handleChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 bg-white/80 backdrop-blur-sm"
                        placeholder={t("placeholderLongitude")} 
                        required 
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Submit Button */}
              <div className="flex justify-center">
                <button 
                  type="submit" 
                  disabled={loading}
                  className="w-full lg:w-auto px-12 py-4 bg-gradient-to-r from-green-500 via-blue-500 to-blue-600 text-white rounded-2xl hover:from-green-600 hover:via-blue-600 hover:to-blue-700 transition-all duration-300 font-bold text-lg disabled:opacity-70 disabled:cursor-not-allowed shadow-xl hover:shadow-2xl transform hover:scale-105 flex items-center justify-center"
                >
                  {loading ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      {t("processing")}
                    </>
                  ) : (
                    t("registerNow")
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* Map Modal */}
      {showMapModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl w-full max-w-5xl max-h-[90vh] flex flex-col shadow-2xl border border-white/20">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h2 className="text-xl lg:text-2xl font-bold text-gray-800">{t("mapModalTitle")}</h2>
              <button 
                className="w-10 h-10 bg-gray-100 hover:bg-red-100 text-gray-600 hover:text-red-500 rounded-full flex items-center justify-center transition-all duration-300"
                onClick={() => { setShowMapModal(false); setSearchQuery(""); setSearchResults([]); }}
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            {/* Search Section */}
            <div className="p-6 border-b border-gray-200">
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Search className="h-5 w-5 text-gray-400" />
                </div>
                <input 
                  type="text" 
                  value={searchQuery} 
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t("mapSearchPlaceholder")}
                  className="w-full pl-12 pr-4 py-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-base transition-all duration-300" 
                />
                {searchLoading && (
                  <div className="absolute inset-y-0 right-0 pr-4 flex items-center">
                    <svg className="animate-spin h-5 w-5 text-gray-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                  </div>
                )}
              </div>
              {searchResults.length > 0 && (
                <div className="mt-4 max-h-48 overflow-y-auto border border-gray-200 rounded-xl bg-gray-50">
                  {searchResults.map((result) => (
                    <button 
                      key={result.place_id} 
                      onClick={() => handleSearchSelect(result)}
                      className="w-full text-left px-4 py-3 hover:bg-white border-b border-gray-200 last:border-b-0 text-sm transition-colors duration-200"
                    >
                      <div className="flex items-start">
                        <MapPin className="w-4 h-4 text-gray-400 mt-0.5 mr-3 flex-shrink-0" />
                        <span className="truncate">{result.display_name}</span>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
            
            {/* Map Container */}
            <div className="flex-1 min-h-0">
              <div className="h-80 lg:h-96 w-full">
                <MapContainer
                  center={mapLocation} 
                  zoom={13} 
                  scrollWheelZoom={true}
                  style={{ height: "100%", width: "100%" }}
                  ref={mapRef}
                  whenCreated={(map) => {
                    mapRef.current = map;
                    setTimeout(() => {
                      map.invalidateSize();
                      if(formData.latitude && formData.longitude) {
                        map.flyTo([Number(formData.latitude), Number(formData.longitude)], map.getZoom());
                      }
                    }, 100);
                  }}
                >
                  <TileLayer 
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" 
                  />
                  <Marker position={mapLocation}>
                    <Popup>
                      <div className="text-sm">
                        <strong>{t("mapSelectedLocation")}</strong><br />
                        Lat: {mapLocation.lat.toFixed(6)}<br />
                        Lng: {mapLocation.lng.toFixed(6)}
                      </div>
                    </Popup>
                  </Marker>
                  <MapEventsHandler />
                </MapContainer>
              </div>
            </div>
            
            {/* Modal Footer */}
            <div className="p-6 border-t border-gray-200 bg-gray-50 rounded-b-3xl">
              <div className="flex flex-col lg:flex-row gap-4 lg:items-center lg:justify-between">
                <div className="flex-1 text-sm text-gray-600 bg-white p-3 rounded-lg border border-gray-200">
                  <strong>{t("mapSelectedLocation")}:</strong> {mapLocation.lat.toFixed(6)}, {mapLocation.lng.toFixed(6)}
                </div>
                <button 
                  onClick={() => { setShowMapModal(false); setSearchQuery(""); setSearchResults([]); }}
                  className="w-full lg:w-auto px-8 py-3 bg-gradient-to-r from-green-500 to-blue-500 text-white rounded-xl hover:from-green-600 hover:to-blue-600 transition-all duration-300 font-medium shadow-lg hover:shadow-xl transform hover:scale-105"
                >
                  {t("confirmLocation")}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}