# Driver App Integration Test Guide

## Overview
This guide helps you test the driver app integration with the backend driver authentication and order management system.

## Prerequisites
1. Backend server running with driver endpoints implemented
2. At least one driver registered in the database
3. At least one order assigned to a driver
4. Driver app built and running

## Testing Steps

### 1. Test Driver Authentication

#### Step 1.1: Request OTP
1. Open the driver app
2. Enter a valid driver phone number (must be registered in database)
3. Tap "Send OTP"
4. Verify you receive an OTP on your phone

**Expected Result**: OTP sent successfully message

#### Step 1.2: Login with OTP
1. Enter the 6-digit OTP received on your phone
2. Wait for automatic login (or tap login button)
3. Verify you're redirected to the orders screen

**Expected Result**: Successful login and navigation to orders screen

### 2. Test Order Management

#### Step 2.1: View Assigned Orders
1. On the orders screen, verify you can see assigned orders
2. Check that orders show correct status (Assigned, Ready for Pickup, etc.)
3. Verify order details (pickup/delivery addresses, items, etc.)

**Expected Result**: Orders are displayed with correct information

#### Step 2.2: Update Order Status
1. Find an order with status "Assigned" or "Ready for Pickup"
2. Tap the action button (e.g., "Mark as Picked Up")
3. Verify the status updates to "Out for Delivery"
4. For delivered orders, tap "Mark as Delivered"
5. Verify status updates to "Delivered"

**Expected Result**: Order status updates successfully

### 3. Test Profile Screen

#### Step 3.1: View Driver Profile
1. Navigate to the Profile tab
2. Verify driver information is displayed correctly
3. Check that rating and completed orders are shown
4. Verify contact information is accurate

**Expected Result**: Profile information displays correctly

#### Step 3.2: Test Logout
1. Tap the "Logout" button
2. Confirm logout in the alert dialog
3. Verify you're redirected to the login screen

**Expected Result**: Successful logout and redirect to login

## API Endpoints Used

The driver app uses these backend endpoints:

### Authentication
- `POST /api/v1/drivers/request-otp` - Request OTP
- `POST /api/v1/drivers/login` - Login with OTP

### Order Management
- `GET /api/v1/drivers/my-orders` - Get driver's orders
- `PUT /api/v1/drivers/my-orders/{order_id}/status` - Update order status

## Status Flow for Drivers

1. **Assigned** → Driver receives order assignment
2. **Ready for Pickup** → Service provider has completed processing
3. **Out for Delivery** → Driver picked up from service provider
4. **Delivered** → Driver delivered to customer
5. **Completed** → Order fully completed

## Troubleshooting

### Common Issues

1. **OTP Not Received**
   - Check phone number format (should include country code)
   - Verify driver exists in database
   - Check backend logs for OTP service errors

2. **Login Fails**
   - Verify OTP is correct and not expired
   - Check backend logs for authentication errors
   - Ensure driver account is active

3. **No Orders Displayed**
   - Verify driver has assigned orders in database
   - Check backend logs for order fetching errors
   - Ensure JWT token is valid

4. **Status Update Fails**
   - Verify order belongs to the driver
   - Check if status transition is valid
   - Review backend logs for update errors

### Debug Information

The app includes comprehensive logging. Check the console for:
- API request/response details
- Authentication token information
- Order data and status updates
- Error messages and stack traces

## Backend Test Scripts

Use these scripts to prepare test data:

1. **Assign Order to Driver**: `python assign_order_to_driver.py`
2. **Test Driver Flow**: `python test_driver_flow.py`

## Success Criteria

The integration is successful when:
- ✅ Driver can login with OTP
- ✅ Driver can view assigned orders
- ✅ Driver can update order status
- ✅ Profile information displays correctly
- ✅ Logout works properly
- ✅ All API calls return expected responses

## Next Steps

After successful testing:
1. Deploy the driver app to app stores
2. Train drivers on the new system
3. Monitor usage and performance
4. Gather feedback for improvements
