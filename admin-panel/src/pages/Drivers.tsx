import React, { useState, useEffect } from 'react';
import { Search, Plus, Star, Phone, Car, Clock, CheckCircle, XCircle } from 'lucide-react';
import { driversAPI } from '../services/api';
import toast from 'react-hot-toast';
import AddDriverForm from '../components/AddDriverForm';

// Enums to match the backend for clarity and type safety
const DriverStatus = {
  AVAILABLE: "available",
  BUSY: "busy",
  OFFLINE: "offline",
  ON_DELIVERY: "on_delivery",
  SUSPENDED: "suspended"
} as const;
type DriverStatusType = typeof DriverStatus[keyof typeof DriverStatus];

// FIX: This interface now perfectly matches the `DriverResponse` from the perfected backend API.
interface Driver {
  id: string; // IDs from MongoDB are strings
  full_name: string;
  email: string;
  phone_number: string;
  license_number: string;
  vehicle_type: string;
  vehicle_plate: string;
  status: DriverStatusType;
  is_verified: boolean; // API sends a boolean for verification
  is_available: boolean;
  rating: number;
  total_deliveries: number;
  created_at: string;
  updated_at: string;
  // Note: Fields like rejection_reason, successful_deliveries, etc., are not in the main GET response.
  // They would be fetched when getting a single driver's detailed view.
}

const Drivers: React.FC = () => {
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [approvalFilter, setApprovalFilter] = useState<string>('all');
  const [showApprovalModal, setShowApprovalModal] = useState(false);
  const [selectedDriver, setSelectedDriver] = useState<Driver | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);

  useEffect(() => {
    fetchDrivers();
  }, []);

  const fetchDrivers = async () => {
    try {
      setLoading(true);
      const data = await driversAPI.getAll();
      setDrivers(Array.isArray(data) ? data : []);
    } catch (error: any) {
      toast.error(error.message || 'Failed to fetch drivers');
      console.error('Error fetching drivers:', error);
      setDrivers([]);
    } finally {
      setLoading(false);
    }
  };

  const handleApproval = async (driverId: string, status: 'approved' | 'rejected') => { // FIX: ID is a string
    if (!driverId) return;
    try {
      await driversAPI.approve(driverId, {
        approval_status: status,
        rejection_reason: status === 'rejected' ? rejectionReason : undefined
      });
      toast.success(`Driver ${status} successfully`);
      fetchDrivers(); // Refresh the list
      setShowApprovalModal(false);
      setSelectedDriver(null);
      setRejectionReason('');
    } catch (error: any) {
      toast.error(error.message || `Failed to ${status} driver`);
    }
  };

  const handleStatusUpdate = async (driverId: string, newStatus: DriverStatusType) => { // FIX: ID is a string
    try {
      await driversAPI.update(driverId, { status: newStatus });
      toast.success('Driver status updated successfully');
      fetchDrivers(); // Refresh the list
    } catch (error: any) {
      toast.error(error.message || 'Failed to update driver status');
    }
  };

  const filteredDrivers = drivers.filter(driver => {
    // FIX: Filtering logic now uses the correct field names from the API response
    const matchesSearch = driver.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          driver.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          driver.vehicle_plate.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === 'all' || driver.status === statusFilter;

    // FIX: Approval filter now correctly checks the `is_verified` boolean field
    const driverApprovalStatus = driver.is_verified ? 'approved' : 'pending';
    const matchesApproval = approvalFilter === 'all' || driverApprovalStatus === approvalFilter;
    
    return matchesSearch && matchesStatus && matchesApproval;
  });

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case 'available': return 'bg-green-100 text-green-800';
      case 'busy': return 'bg-yellow-100 text-yellow-800';
      case 'on_delivery': return 'bg-blue-100 text-blue-800';
      case 'offline': return 'bg-gray-200 text-gray-800';
      case 'suspended': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getApprovalBadgeColor = (isVerified: boolean) => { // FIX: Logic now based on the boolean
    return isVerified ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800';
  };

  const getVehicleIcon = (vehicleType: string) => {
    switch (vehicleType) {
      case 'motorcycle': return '🏍️';
      case 'car': return '🚗';
      case 'van': return '🚐';
      case 'bicycle': return '🚲';
      default: return '📦';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="loading-spinner"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Drivers</h1>
          <p className="text-gray-600">Manage delivery drivers and their status</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowAddForm(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Add Driver
        </button>
      </div>

      {/* Filters */}
      <div className="card">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search by name, email, or plate..."
              className="input pl-10"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <select className="input w-full sm:w-auto" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="all">All Status</option>
            <option value="available">Available</option>
            <option value="busy">Busy</option>
            <option value="on_delivery">On Delivery</option>
            <option value="offline">Offline</option>
            <option value="suspended">Suspended</option>
          </select>
          <select className="input w-full sm:w-auto" value={approvalFilter} onChange={(e) => setApprovalFilter(e.target.value)}>
            <option value="all">All Approval</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
          </select>
        </div>
      </div>

      {/* Drivers Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredDrivers.map((driver) => {
            const approvalStatusText = driver.is_verified ? 'Approved' : 'Pending';
            const approvalBadgeColor = getApprovalBadgeColor(driver.is_verified);

            return (
              <div key={driver.id} className="card hover:shadow-lg transition-shadow">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center">
                    <div className="h-12 w-12 rounded-full bg-gray-700 flex items-center justify-center text-white">
                      <span className="text-lg font-medium">
                        {driver.full_name ? driver.full_name.charAt(0).toUpperCase() : 'D'}
                      </span>
                    </div>
                    <div className="ml-3">
                      <h3 className="text-lg font-medium text-gray-900">{driver.full_name}</h3>
                      <div className="flex items-center">
                        <Star className="h-4 w-4 text-yellow-400 fill-current" />
                        <span className="ml-1 text-sm text-gray-600">{driver.rating.toFixed(1)}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-col items-end space-y-2">
                    <span className={`inline-flex capitalize px-2 py-1 text-xs font-semibold rounded-full ${getStatusBadgeColor(driver.status)}`}>
                      {driver.status.replace('_', ' ')}
                    </span>
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${approvalBadgeColor}`}>
                      {approvalStatusText}
                    </span>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center text-sm text-gray-600">
                    <Phone className="h-4 w-4 mr-2 text-gray-400" />
                    {driver.phone_number}
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <Car className="h-4 w-4 mr-2 text-gray-400" />
                    <div>
                      <span className="mr-2">{getVehicleIcon(driver.vehicle_type)}</span>
                      {driver.vehicle_plate}
                    </div>
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <Clock className="h-4 w-4 mr-2 text-gray-400" />
                    Updated: {new Date(driver.updated_at).toLocaleString()}
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-gray-200">
                  <div className="text-sm">
                    <span className="text-gray-600">Total Deliveries:</span>
                    <span className="font-medium ml-2">{driver.total_deliveries}</span>
                  </div>
                </div>

                <div className="mt-4 space-y-2">
                  {!driver.is_verified && (
                    <div className="flex space-x-2">
                      <button className="flex-1 btn btn-success text-sm" onClick={() => handleApproval(driver.id, 'approved')}>
                        <CheckCircle className="h-4 w-4 mr-1" /> Approve
                      </button>
                      <button className="flex-1 btn btn-danger text-sm" onClick={() => { setSelectedDriver(driver); setShowApprovalModal(true); }}>
                        <XCircle className="h-4 w-4 mr-1" /> Reject
                      </button>
                    </div>
                  )}
                  {driver.is_verified && (
                     <select
                       value={driver.status}
                       onChange={(e) => handleStatusUpdate(driver.id, e.target.value as DriverStatusType)}
                       className="w-full text-sm input"
                     >
                       <option value={DriverStatus.AVAILABLE}>Set to Available</option>
                       <option value={DriverStatus.BUSY}>Set to Busy</option>
                       <option value={DriverStatus.ON_DELIVERY}>Set to On Delivery</option>
                       <option value={DriverStatus.OFFLINE}>Set to Offline</option>
                       <option value={DriverStatus.SUSPENDED}>Suspend Driver</option>
                     </select>
                  )}
                </div>
              </div>
            )
        })}
      </div>

      {filteredDrivers.length === 0 && !loading && (
        <div className="text-center py-12">
          <div className="text-gray-500">
            {searchTerm ? 'No drivers found matching your search.' : 'No drivers found. Try adding one!'}
          </div>
        </div>
      )}

      {/* Rejection Modal */}
      {showApprovalModal && selectedDriver && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <h3 className="text-lg font-medium mb-4">Reject Driver: {selectedDriver.full_name}</h3>
            <textarea
              className="w-full border border-gray-300 rounded p-2 mb-4"
              rows={3}
              placeholder="Enter rejection reason (required)..."
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
            />
            <div className="flex justify-end space-x-2">
              <button className="btn btn-secondary" onClick={() => { setShowApprovalModal(false); setSelectedDriver(null); setRejectionReason(''); }}>
                Cancel
              </button>
              <button className="btn btn-danger" onClick={() => handleApproval(selectedDriver.id, 'rejected')} disabled={!rejectionReason.trim()}>
                Confirm Rejection
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Form Modal */}
      {showAddForm && (
        <AddDriverForm
          onClose={() => setShowAddForm(false)}
          onSuccess={() => {
            fetchDrivers();
            setShowAddForm(false);
          }}
        />
      )}
    </div>
  );
};

export default Drivers;