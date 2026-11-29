# Driver App Setup Guide

## 🎯 Overview
This is the **WashLink Driver App** - converted from the service provider app with dedicated driver authentication and order management.

## 🔑 Key Changes Made

### 1. **Isolated Driver JWT Authentication**
- **Backend**: Created separate `DRIVER_SECRET_KEY` and `DRIVER_ALGORITHM` in `backend/core/config.py`
- **Backend**: Added `create_driver_access_token()` and `verify_driver_token()` in `backend/core/security.py`
- **Backend**: Driver login now uses `create_driver_access_token()` to sign tokens with driver-specific secret
- **Backend**: `get_current_driver()` dependency now uses `verify_driver_token()` to verify with driver-specific secret

### 2. **Token Cache Clearing**
- **App**: Added automatic token clearing on app start in `app/_layout.tsx`
- **App**: Added token clearing before OTP request in `app/login.tsx`
- **Why**: Prevents old service provider tokens from conflicting with new driver tokens

### 3. **Platform-Aware API Configuration**
- **App**: Updated `services/api.ts` to use correct base URL based on platform:
  - **Android Emulator**: `http://10.0.2.2:8000/api/v1` (maps to host's localhost)
  - **iOS Simulator**: `http://localhost:8000/api/v1`
  - **Physical Device**: Set your LAN IP (e.g., `http://192.168.1.50:8000/api/v1`)

### 4. **Driver-Specific Endpoints**
- **Login**: `POST /api/v1/drivers/request-otp` → `POST /api/v1/drivers/login`
- **Orders**: `GET /api/v1/drivers/my-orders`
- **Status Update**: `PUT /api/v1/drivers/my-orders/{order_id}/status`

## 🚀 How to Run

### Backend Setup
1. **Start the backend server**:
   ```bash
   cd backend
   python main.py
   ```
   - Server runs on `http://localhost:8000`
   - API docs available at `http://localhost:8000/docs`

2. **Verify driver endpoints**:
   - Open `http://localhost:8000/docs`
   - Look for "Drivers" section
   - Test endpoints with Swagger UI

### App Setup

#### For Android Emulator
1. **Start the emulator**
2. **Run the app**:
   ```bash
   cd driver
   npx expo start
   ```
3. **Press `a`** to open in Android emulator
4. **API will automatically use** `http://10.0.2.2:8000/api/v1`

#### For iOS Simulator
1. **Start the simulator**
2. **Run the app**:
   ```bash
   cd driver
   npx expo start
   ```
3. **Press `i`** to open in iOS simulator
4. **API will automatically use** `http://localhost:8000/api/v1`

#### For Physical Device
1. **Find your computer's LAN IP**:
   - Windows: `ipconfig` → look for IPv4 Address
   - Mac/Linux: `ifconfig` → look for inet address
   - Example: `192.168.1.50`

2. **Update API URL** in `driver/services/api.ts`:
   ```typescript
   // Uncomment and set your LAN IP:
   return 'http://192.168.1.50:8000/api/v1';
   ```

3. **Ensure backend is accessible**:
   - Backend must be running on `0.0.0.0` (not just `127.0.0.1`)
   - Check firewall allows port 8000

4. **Run the app**:
   ```bash
   cd driver
   npx expo start
   ```
5. **Scan QR code** with Expo Go app

## 🔐 Authentication Flow

### 1. **Request OTP**
- User enters phone number (e.g., `0951521621`)
- App calls `POST /api/v1/drivers/request-otp`
- Backend sends OTP via AfroMessage SMS

### 2. **Login with OTP**
- User enters 6-digit OTP
- App calls `POST /api/v1/drivers/login`
- Backend verifies OTP and returns:
  ```json
  {
    "message": "Login successful",
    "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "token_type": "bearer",
    "driver": {
      "id": "...",
      "full_name": "Driver Name",
      "phone_number": "0951521621",
      ...
    }
  }
  ```
- **Token is signed with `DRIVER_SECRET_KEY`** (isolated from other tokens)

### 3. **Authenticated Requests**
- App stores token in AsyncStorage under `userToken`
- Axios interceptor automatically adds `Authorization: Bearer <token>` header
- Backend verifies token using `verify_driver_token()` with `DRIVER_SECRET_KEY`

## 🧪 Testing

### Test Driver Login
1. **Create a test driver** (if not exists):
   ```bash
   cd backend
   python create_test_driver.py
   ```

2. **Request OTP** in the app:
   - Phone: `0951521621`
   - Check backend console for OTP code

3. **Enter OTP** and login
   - Should see "Login successful"
   - Should navigate to orders screen

### Test Orders Endpoint
1. **Assign an order to driver**:
   ```bash
   cd backend
   python assign_test_order_to_driver.py
   ```

2. **Open app** → Orders tab
   - Should see assigned orders
   - Can update order status

### Debug Token Issues
1. **Check token in app**:
   - Open React Native debugger
   - Look for console logs:
     ```
     🔑 API Request Interceptor:
        URL: /drivers/my-orders
        Token exists: true
        Token preview: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
     ```

2. **Decode token** at [jwt.io](https://jwt.io):
   - Copy token from logs
   - Paste in jwt.io
   - Verify payload has `driver_id` field

3. **Check backend logs**:
   - Should see: `🚗 get_current_driver called!`
   - Should NOT see: `🚨 get_current_user called instead...`

## 🐛 Troubleshooting

### Issue: "Signature verification failed"
**Cause**: Old token from service provider app still in AsyncStorage

**Fix**:
1. Close the app completely
2. Clear app data (or uninstall/reinstall)
3. Restart the app (will auto-clear old tokens)
4. Login again with fresh OTP

### Issue: "Network Error" or "Connection refused"
**Cause**: Wrong API base URL for your platform

**Fix**:
- **Android Emulator**: Use `http://10.0.2.2:8000/api/v1`
- **iOS Simulator**: Use `http://localhost:8000/api/v1`
- **Physical Device**: Use your LAN IP (e.g., `http://192.168.1.50:8000/api/v1`)

### Issue: "Invalid token" after login
**Cause**: Backend not restarted after adding driver JWT secret

**Fix**:
1. Stop backend server
2. Restart: `python main.py`
3. Clear app token and login again

### Issue: "get_current_user called instead of get_current_driver"
**Cause**: Route conflict or old import cache

**Fix**:
1. Hard restart backend (kill all uvicorn processes)
2. Verify route in backend logs: should show `/api/v1/drivers/my-orders`
3. Check backend code: `get_current_driver` should use `verify_driver_token()`

## 📝 Important Notes

1. **Token Isolation**: Driver tokens are completely separate from user/provider tokens. They use different secrets and cannot be used interchangeably.

2. **Auto Token Clearing**: The app automatically clears old tokens on:
   - App start (first time)
   - Before OTP request
   - On 401 Unauthorized response

3. **Platform Detection**: API base URL is automatically set based on `Platform.OS`. No manual configuration needed for emulators.

4. **Token Storage**: Tokens are stored in AsyncStorage under `userToken` key. User data stored under `user` key.

5. **Backend Reloader**: Backend has `--reload` enabled, so code changes auto-reload. But for config changes (like `DRIVER_SECRET_KEY`), do a hard restart.

## 🎉 Success Checklist

- [ ] Backend running on `http://localhost:8000`
- [ ] Driver endpoints visible in `/docs`
- [ ] Test driver exists in database
- [ ] App running on emulator/device
- [ ] Correct API base URL for platform
- [ ] OTP request works (SMS sent)
- [ ] Login works (token received)
- [ ] Orders screen loads (shows assigned orders)
- [ ] Status update works
- [ ] No "signature verification failed" errors
- [ ] Backend logs show `get_current_driver` (not `get_current_user`)

## 🔗 Related Files

### Backend
- `backend/core/config.py` - Driver JWT secret configuration
- `backend/core/security.py` - Driver token creation/verification
- `backend/api/deps.py` - `get_current_driver()` dependency
- `backend/api/v1/endpoints/drivers.py` - Driver endpoints
- `backend/api/v1/routers.py` - Router configuration

### App
- `driver/services/api.ts` - API service with platform-aware URL
- `driver/app/_layout.tsx` - Token clearing on app start
- `driver/app/login.tsx` - Login screen with token clearing
- `driver/app/(tabs)/index.tsx` - Orders screen
- `driver/app/(tabs)/profile.tsx` - Profile screen

## 🆘 Support

If you encounter issues:
1. Check backend logs for errors
2. Check app console logs for network errors
3. Verify token payload at jwt.io
4. Ensure backend and app are on same network (for physical device)
5. Try clearing AsyncStorage and logging in again
