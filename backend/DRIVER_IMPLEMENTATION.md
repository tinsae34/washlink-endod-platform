# Driver Authentication and Order Management Implementation

## Overview
This document describes the implementation of driver authentication and order management functionality, following the same pattern as the service provider implementation.

## Features Implemented

### 1. Driver Authentication
- **OTP Request Endpoint**: `/api/v1/drivers/request-otp`
  - Validates driver exists and is active
  - Sends OTP via AfroMessage API
  - Returns success message

- **Login Endpoint**: `/api/v1/drivers/login`
  - Verifies OTP using AfroMessage API
  - Issues JWT token with 6-month expiration
  - Returns driver information and access token

### 2. Driver Order Management
- **Get Assigned Orders**: `/api/v1/drivers/my-orders`
  - Fetches orders assigned to the authenticated driver
  - Supports pagination (skip/limit)
  - Returns detailed order information

- **Update Order Status**: `/api/v1/drivers/my-orders/{order_id}/status`
  - Allows drivers to update order status
  - Supports status transitions: PICKED_UP → OUT_FOR_DELIVERY, DELIVERED, etc.
  - Validates driver authorization for the order

### 3. Authentication System
- **JWT Token Structure**:
  ```json
  {
    "sub": "driver_id",
    "driver_id": "driver_id", 
    "role": "driver",
    "is_active": true
  }
  ```

- **Authentication Dependency**: `get_current_driver()`
  - Validates JWT token
  - Extracts driver_id from token
  - Fetches driver from database
  - Validates driver is active

## API Endpoints

### Authentication Endpoints

#### POST `/api/v1/drivers/request-otp`
Request OTP for driver login.

**Request Body:**
```json
{
  "phone_number": "251912345678"
}
```

**Response:**
```json
{
  "message": "OTP sent successfully to your phone number",
  "phone_number": "251912345678"
}
```

#### POST `/api/v1/drivers/login`
Login driver with phone number and OTP.

**Request Body:**
```json
{
  "phone_number": 251912345678,
  "otp": "123456"
}
```

**Response:**
```json
{
  "message": "Login successful",
  "access_token": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9...",
  "token_type": "bearer",
  "driver": {
    "id": "64f8a1b2c3d4e5f6a7b8c9d0",
    "full_name": "John Doe",
    "phone_number": "251912345678",
    "status": "available",
    "is_verified": true
  }
}
```

### Order Management Endpoints

#### GET `/api/v1/drivers/my-orders`
Get driver's assigned orders.

**Headers:**
```
Authorization: Bearer <access_token>
```

**Query Parameters:**
- `skip` (optional): Number of orders to skip (default: 0)
- `limit` (optional): Maximum number of orders to return (default: 100)

**Response:**
```json
[
  {
    "id": "64f8a1b2c3d4e5f6a7b8c9d1",
    "user_id": "64f8a1b2c3d4e5f6a7b8c9d2",
    "service_provider_id": "64f8a1b2c3d4e5f6a7b8c9d3",
    "driver_id": "64f8a1b2c3d4e5f6a7b8c9d0",
    "status": "assigned",
    "subtotal": 150.0,
    "delivery": true,
    "delivery_charge": 25.0,
    "items": [...],
    "created_at": "2024-01-15T10:30:00Z",
    "assigned_at": "2024-01-15T10:35:00Z"
  }
]
```

#### PUT `/api/v1/drivers/my-orders/{order_id}/status`
Update order status.

**Headers:**
```
Authorization: Bearer <access_token>
```

**Request Body:**
```json
{
  "status": "OUT_FOR_DELIVERY"
}
```

**Response:**
```json
{
  "message": "Order status updated successfully",
  "order": {
    "id": "64f8a1b2c3d4e5f6a7b8c9d1",
    "status": "OUT_FOR_DELIVERY",
    "accepted_at": "2024-01-15T11:00:00Z",
    ...
  }
}
```

## Status Mapping

The system maps common status formats to actual OrderStatus enum values:

| Input Status | Mapped Status | Description |
|-------------|---------------|-------------|
| PICKED_UP | OUT_FOR_DELIVERY | Driver picked up from service provider |
| DELIVERED | DELIVERED | Order delivered to customer |
| COMPLETED | COMPLETED | Order completed |
| CANCELLED | CANCELLED | Order cancelled |
| ASSIGNED | ASSIGNED | Order assigned to driver |
| READY_FOR_PICKUP | READY_FOR_PICKUP | Ready for driver pickup |
| OUT_FOR_DELIVERY | OUT_FOR_DELIVERY | Out for delivery |
| IN_PROGRESS | IN_PROGRESS | Order in progress |

## Database Integration

### Order Assignment
Orders are assigned to drivers through the existing order assignment system:
- Orders have both `service_provider_id` and `driver_id` fields
- Assignment is done via admin panel or automated system
- Driver status is updated to "busy" when assigned an order

### Order Retrieval
- Uses existing `get_by_driver()` method in `OrderMongoCRUD`
- Supports both string and ObjectId formats for compatibility
- Includes comprehensive logging for debugging

## Testing

### Test Scripts
1. **`test_driver_flow.py`**: Complete end-to-end testing
2. **`assign_order_to_driver.py`**: Helper script to assign orders for testing

### Running Tests
```bash
# Assign an order to a driver first
python assign_order_to_driver.py

# Test the complete driver flow
python test_driver_flow.py
```

## Security Features

1. **JWT Token Authentication**: Secure token-based authentication
2. **OTP Verification**: Phone number verification via AfroMessage
3. **Authorization Checks**: Drivers can only access their own orders
4. **Input Validation**: Comprehensive validation of all inputs
5. **Error Handling**: Proper error responses and logging

## Integration with Existing System

### Service Provider Compatibility
- Follows the same authentication pattern as service providers
- Uses the same OTP service (AfroMessage)
- Compatible with existing order assignment system
- Uses the same JWT token structure (with role differentiation)

### Admin Panel Integration
- Orders can be assigned to drivers via existing admin panel
- Driver status updates are reflected in the system
- Compatible with existing order management workflows

## Files Modified/Created

### Modified Files
- `backend/api/v1/endpoints/drivers.py`: Added authentication and order endpoints
- `backend/api/deps.py`: Added `get_current_driver()` dependency

### Created Files
- `backend/test_driver_flow.py`: Test script for driver flow
- `backend/assign_order_to_driver.py`: Helper script for testing
- `backend/DRIVER_IMPLEMENTATION.md`: This documentation

## Next Steps

1. **Frontend Integration**: Update driver mobile app to use new endpoints
2. **Testing**: Run comprehensive tests with real driver accounts
3. **Monitoring**: Add monitoring and analytics for driver operations
4. **Optimization**: Optimize database queries for better performance
5. **Documentation**: Update API documentation with new endpoints

## Error Handling

The implementation includes comprehensive error handling:
- Invalid phone numbers
- Inactive driver accounts
- Invalid OTP codes
- Unauthorized access attempts
- Order not found errors
- Database connection issues

All errors return appropriate HTTP status codes and descriptive error messages.
