import React, { useState } from 'react';
import { X } from 'lucide-react';
import LocationPicker from './LocationPicker';
import { driversAPI } from '../services/api';
import toast from 'react-hot-toast';

interface AddDriverFormProps {
  onClose: () => void;
  onSuccess: () => void;
}

interface DriverFormData {
  full_name: string;
  email: string;
  phone_number: string;
  password: string;
  license_number?: string;
  vehicle_type: string;
  vehicle_plate?: string;
  current_location: [number, number]; // [lng, lat]
}

const AddDriverForm: React.FC<AddDriverFormProps> = ({ onClose, onSuccess }) => {
  const [formData, setFormData] = useState<DriverFormData>({
    full_name: '',
    email: '',
    phone_number: '',
    password: '',
    license_number: '',
    vehicle_type: '',
    vehicle_plate: '',
    current_location: [38.7578, 8.9806], // Default location: Addis Ababa
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // ========================================================================
    // REFINEMENT 1: ADD CLIENT-SIDE VALIDATION
    // This logic provides instant feedback without needing to call the API.
    // ========================================================================
    if (formData.full_name.trim().split(' ').length < 2) {
      toast.error('Please enter both a first and last name.');
      return; // Stop the submission
    }
    if (formData.password.length < 4) {
      toast.error('Password must be at least 4 characters long.');
      return; // Stop the submission
    }
    if (formData.vehicle_type === '') {
        toast.error('Please select a vehicle type.');
        return; // Stop the submission
    }
    // You can add more validation checks here (e.g., for phone number format)

    try {
      // Remove empty optional fields before submitting
      const submitData = { ...formData };
      if (!submitData.license_number) delete submitData.license_number;
      if (!submitData.vehicle_plate) delete submitData.vehicle_plate;
      
      await driversAPI.create(submitData);
      toast.success('Driver added successfully');
      onSuccess();
      onClose();
    } catch (error: any) { // Type 'error' as 'any' to inspect it
      // ========================================================================
      // REFINEMENT 2: DISPLAY SPECIFIC ERROR MESSAGES FROM THE API
      // This gives the user helpful context, like "Email already exists".
      // ========================================================================
      console.error('Error adding driver:', error);

      // The 'error.message' comes from the generic `apiRequest` function.
      // It will contain the "detail" message from your FastAPI backend.
      const errorMessage = error.message || 'An unexpected error occurred.';
      
      toast.error(errorMessage);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-3xl max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold">Add New Driver</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <X className="h-6 w-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* --- The JSX and all input fields remain exactly the same --- */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700">Full Name *</label>
              <input
                type="text"
                name="full_name"
                required
                className="input mt-1"
                value={formData.full_name}
                onChange={handleChange}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Email *</label>
              <input
                type="email"
                name="email"
                required
                className="input mt-1"
                value={formData.email}
                onChange={handleChange}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Phone Number *</label>
              <input
                type="tel"
                name="phone_number"
                required
                className="input mt-1"
                value={formData.phone_number}
                onChange={handleChange}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">License Number</label>
              <input
                type="text"
                name="license_number"
                className="input mt-1"
                value={formData.license_number || ''}
                onChange={handleChange}
                placeholder="Optional"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Password *</label>
              <input
                type="password"
                name="password"
                required
                className="input mt-1"
                value={formData.password}
                onChange={handleChange}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Vehicle Type *</label>
              <select
                name="vehicle_type"
                required
                className="input mt-1"
                value={formData.vehicle_type}
                onChange={handleChange}
              >
                <option value="">Select vehicle type</option>
                <option value="motorcycle">Motorcycle</option>
                <option value="car">Car</option>
                <option value="van">Van</option>
                <option value="bicycle">Bicycle</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Vehicle Plate</label>
              <input
                type="text"
                name="vehicle_plate"
                className="input mt-1"
                value={formData.vehicle_plate || ''}
                onChange={handleChange}
                placeholder="Optional"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Current Location *
            </label>
            <LocationPicker
              latitude={formData.current_location[1]}
              longitude={formData.current_location[0]}
              onLocationChange={(lat, lng) => {
                setFormData(prev => ({
                  ...prev,
                  current_location: [lng, lat]
                }));
              }}
            />
          </div>

          <div className="flex justify-end gap-4">
            <button
              type="button"
              onClick={onClose}
              className="btn btn-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
            >
              Add Driver
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddDriverForm;