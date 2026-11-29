import React, { useState } from 'react'
import { providersAPI } from '../services/api'
import toast from 'react-hot-toast'
import LocationPicker from './LocationPicker'

interface AddProviderFormProps {
  onClose: () => void
  onSuccess: () => void
}

const AddProviderForm: React.FC<AddProviderFormProps> = ({ onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    first_name: '',
    middle_name: '',
    last_name: '',
    email: '',
    phone_number: '',
    address: '',
    nearby_condominum: '',
    date_of_birth: '',
    washing_machine: true,
    has_dryer: false,
    has_iron: true,
    longitude: '',
    latitude: '',
    business_name: '',
    business_license: '',
    description: '',
    max_daily_orders: '20',
    service_radius: '10'
  })
  
  const [locationSelected, setLocationSelected] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    try {
      const data = new FormData()
      Object.entries(formData).forEach(([key, value]) => {
        if (value !== '') {
          if (typeof value === 'boolean') {
            data.append(key, value ? 'true' : 'false')
          } else {
            data.append(key, value)
          }
        }
      })

      await providersAPI.create(data)
      toast.success('Service provider added successfully')
      onSuccess()
      onClose()
    } catch (error) {
      toast.error('Failed to add service provider')
      console.error('Error adding service provider:', error)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
    }))
  }

  const handleLocationChange = (lat: number, lng: number, address?: string) => {
    setFormData(prev => ({
      ...prev,
      latitude: lat.toString(),
      longitude: lng.toString(),
      address: address || prev.address
    }))
    setLocationSelected(true)
  }

  return (
    <>
      {/* Backdrop with blur effect */}
      <div 
        className="fixed inset-0 bg-black/30 backdrop-blur-sm z-40"
        onClick={onClose}
      />
      
      {/* Modal Content */}
      <div className="fixed inset-0 flex items-center justify-center p-4 z-50 pointer-events-none">
        <div className="bg-white rounded-lg p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto relative shadow-xl pointer-events-auto">
          <div className="sticky top-0 bg-white pb-4 mb-4 border-b border-gray-200">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold">Add New Service Provider</h2>
              <button
                onClick={onClose}
                className="text-gray-400 hover:text-gray-500 focus:outline-none"
              >
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Personal Information */}
              <div>
                <label className="block text-sm font-medium text-gray-700">First Name</label>
                <input
                  type="text"
                  name="first_name"
                  value={formData.first_name}
                  onChange={handleChange}
                  className="input mt-1"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700">Middle Name</label>
                <input
                  type="text"
                  name="middle_name"
                  value={formData.middle_name}
                  onChange={handleChange}
                  className="input mt-1"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700">Last Name</label>
                <input
                  type="text"
                  name="last_name"
                  value={formData.last_name}
                  onChange={handleChange}
                  className="input mt-1"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700">Email</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className="input mt-1"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700">Phone Number</label>
                <input
                  type="tel"
                  name="phone_number"
                  value={formData.phone_number}
                  onChange={handleChange}
                  className="input mt-1"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700">Date of Birth</label>
                <input
                  type="date"
                  name="date_of_birth"
                  value={formData.date_of_birth}
                  onChange={handleChange}
                  className="input mt-1"
                  required
                />
              </div>

              {/* Location Information */}
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700">Address</label>
                <input
                  type="text"
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  className="input mt-1"
                  placeholder="Address will be auto-filled when you select location on map"
                  required
                />
                <p className="mt-1 text-xs text-gray-500">
                  Select location on the map below to automatically fill this field
                </p>
              </div>
              
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700">Nearby Condominium</label>
                <input
                  type="text"
                  name="nearby_condominum"
                  value={formData.nearby_condominum}
                  onChange={handleChange}
                  className="input mt-1"
                  required
                />
              </div>
              
              {/* Interactive Map for Location Selection */}
              <div className="md:col-span-2 space-y-4">
                <LocationPicker
                  latitude={formData.latitude ? parseFloat(formData.latitude) : undefined}
                  longitude={formData.longitude ? parseFloat(formData.longitude) : undefined}
                  onLocationChange={handleLocationChange}
                  height="350px"
                />

                {/* Hidden coordinate fields for form submission */}
                <input type="hidden" name="latitude" value={formData.latitude} />
                <input type="hidden" name="longitude" value={formData.longitude} />
                
                {!locationSelected && (
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                    <div className="flex">
                      <svg className="w-5 h-5 text-yellow-400 mr-2" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                      </svg>
                      <div>
                        <h4 className="text-sm font-medium text-yellow-800">Location Required</h4>
                        <p className="text-sm text-yellow-700">Please select a location on the map above to continue.</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Business Information */}
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Business Name <span className="text-gray-400 font-normal">(Optional)</span>
                </label>
                <input
                  type="text"
                  name="business_name"
                  value={formData.business_name}
                  onChange={handleChange}
                  className="input mt-1"
                  placeholder="Enter business name if applicable"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Business License <span className="text-gray-400 font-normal">(Optional)</span>
                </label>
                <input
                  type="text"
                  name="business_license"
                  value={formData.business_license}
                  onChange={handleChange}
                  className="input mt-1"
                  placeholder="Enter business license number if available"
                />
              </div>

              {/* Service Information */}
              <div>
                <label className="block text-sm font-medium text-gray-700">Max Daily Orders</label>
                <input
                  type="number"
                  name="max_daily_orders"
                  value={formData.max_daily_orders}
                  onChange={handleChange}
                  className="input mt-1"
                  min="1"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700">Service Radius (km)</label>
                <input
                  type="number"
                  name="service_radius"
                  value={formData.service_radius}
                  onChange={handleChange}
                  className="input mt-1"
                  min="1"
                  max="50"
                  required
                />
              </div>

              {/* Equipment */}
              <div className="md:col-span-2 space-y-2">
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    name="washing_machine"
                    checked={formData.washing_machine}
                    onChange={handleChange}
                    className="h-4 w-4 text-primary-600 rounded border-gray-300"
                  />
                  <label className="ml-2 text-sm text-gray-700">Has Washing Machine</label>
                </div>
                
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    name="has_dryer"
                    checked={formData.has_dryer}
                    onChange={handleChange}
                    className="h-4 w-4 text-primary-600 rounded border-gray-300"
                  />
                  <label className="ml-2 text-sm text-gray-700">Has Dryer</label>
                </div>
                
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    name="has_iron"
                    checked={formData.has_iron}
                    onChange={handleChange}
                    className="h-4 w-4 text-primary-600 rounded border-gray-300"
                  />
                  <label className="ml-2 text-sm text-gray-700">Has Iron</label>
                </div>
              </div>

              {/* Description */}
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700">Description</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  className="input mt-1"
                  rows={3}
                />
              </div>
            </div>

            <div className="sticky bottom-0 bg-white pt-4 mt-6 border-t border-gray-200">
              <div className="flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!locationSelected}
                  className="btn btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Add Provider
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </>
  )
}

export default AddProviderForm 