# Driver App Test Checklist

## 🧪 Quick Test Steps

### Step 1: Backend Verification
```bash
# Terminal 1: Start backend
cd backend
python main.py
```

**Expected Output**:
```
INFO:     Started server process
INFO:     Waiting for application startup.
INFO:     MongoDB connection initialized
INFO:     Application startup complete.
INFO:     Uvicorn running on http://0.0.0.0:8000
```

**Verify**:
- [ ] Server starts without errors
- [ ] Open http://localhost:8000/docs
- [ ] See "Drivers" section with endpoints:
  - POST /api/v1/drivers/request-otp
  - POST /api/v1/drivers/login
  - GET /api/v1/drivers/my-orders
  - PUT /api/v1/drivers/my-orders/{order_id}/status

### Step 2: Create Test Driver (if needed)
```bash
# Terminal 2
cd backend
python create_test_driver.py
```

**Expected Output**:
```
Test driver created successfully!
Phone: 0951521621
```

### Step 3: Start Driver App
```bash
# Terminal 3
cd driver
npx expo start
```

**Expected Output**:
```
› Metro waiting on exp://...
› Scan the QR code above with Expo Go (Android) or the Camera app (iOS)

› Press a │ open Android
› Press i │ open iOS simulator
```

**Verify**:
- [ ] Metro bundler starts
- [ ] No compilation errors
- [ ] Console shows:
  ```
  🌐 API running on: http://10.0.2.2:8000/api/v1  (Android)
  📱 Platform: android
  ```

### Step 4: Test Login Flow

#### 4.1 Request OTP
1. **Open app** (press `a` for Android or `i` for iOS)
2. **Enter phone**: `0951521621`
3. **Press "Send OTP"**

**Expected**:
- [ ] Alert: "OTP Sent"
- [ ] App console shows:
  ```
  🧹 Clearing any existing tokens before OTP request...
  ✅ Tokens cleared, requesting OTP...
  ```
- [ ] Backend console shows OTP code (e.g., `OTP: 123456`)

#### 4.2 Enter OTP
1. **Check backend console** for OTP code
2. **Enter the 6-digit OTP** in app
3. **Wait for auto-login** (triggers when 6 digits entered)

**Expected**:
- [ ] App console shows:
  ```
  Login successful: {message: "Login successful", access_token: "eyJ...", ...}
  Driver data: {id: "...", full_name: "Test Driver", ...}
  Stored user: {...}
  Stored token: Token stored
  ✅ Data stored successfully, navigating to tabs
  ```
- [ ] Backend console shows:
  ```
  INFO:     127.0.0.1:xxxxx - "POST /api/v1/drivers/login HTTP/1.1" 200 OK
  ```
- [ ] App navigates to Orders screen

### Step 5: Test Orders Endpoint

#### 5.1 Assign Test Order (Optional)
```bash
# Terminal 2
cd backend
python assign_test_order_to_driver.py
```

#### 5.2 View Orders in App
1. **App should be on Orders tab** (after login)
2. **Pull to refresh** if needed

**Expected**:
- [ ] App console shows:
  ```
  🔑 API Request Interceptor:
     URL: /drivers/my-orders
     Token exists: true
     Token preview: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
     Authorization header set
  ```
- [ ] Backend console shows:
  ```
  INFO:api.deps:==================================================
  INFO:api.deps:🚗 get_current_driver called!
  INFO:api.deps:==================================================
  INFO:api.deps:   Request URL: http://localhost:8000/api/v1/drivers/my-orders?skip=0&limit=100
  INFO:api.deps:   Token from cookie: None...
  INFO:api.deps:   Auth header: Bearer eyJ...
  INFO:api.deps:   Extracted token from Bearer: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
  INFO:api.deps:   Token payload: {'sub': '...', 'driver_id': '...', 'role': 'driver', ...}
  INFO:api.deps:   Driver ID from token: ...
  INFO:api.deps:   Driver lookup result: <Driver ...>
  INFO:api.deps:✅ Driver found: Test Driver
  INFO:api.deps:✅ Driver authenticated: Test Driver
  INFO:     127.0.0.1:xxxxx - "GET /api/v1/drivers/my-orders?skip=0&limit=100 HTTP/1.1" 200 OK
  ```
- [ ] **NO "get_current_user called" messages**
- [ ] **NO "Signature verification failed" errors**
- [ ] Orders display in app (or "No orders" if none assigned)

### Step 6: Test Status Update
1. **If orders exist**, tap on an order
2. **Change status** (e.g., "Mark as Picked Up")
3. **Confirm**

**Expected**:
- [ ] App console shows:
  ```
  🔑 API Request Interceptor:
     URL: /drivers/my-orders/{order_id}/status
     Token exists: true
     Authorization header set
  ```
- [ ] Backend console shows:
  ```
  INFO:api.deps:🚗 get_current_driver called!
  INFO:api.deps:✅ Driver authenticated: Test Driver
  INFO:     127.0.0.1:xxxxx - "PUT /api/v1/drivers/my-orders/{order_id}/status HTTP/1.1" 200 OK
  ```
- [ ] Order status updates in app
- [ ] Success message shown

## ✅ Success Criteria

All of the following should be TRUE:
- [ ] Backend starts without errors
- [ ] App starts without errors
- [ ] OTP request succeeds
- [ ] Login succeeds and navigates to Orders
- [ ] Token is stored in AsyncStorage
- [ ] Orders endpoint returns 200 OK
- [ ] Backend logs show `get_current_driver` (NOT `get_current_user`)
- [ ] No "Signature verification failed" errors
- [ ] Status update works (if orders exist)

## ❌ Common Failures & Fixes

### Failure: "Network Error" in app
**Cause**: Wrong API base URL

**Fix**:
- Android Emulator: Should auto-use `http://10.0.2.2:8000/api/v1`
- iOS Simulator: Should auto-use `http://localhost:8000/api/v1`
- Physical Device: Update `driver/services/api.ts` with your LAN IP

### Failure: "Signature verification failed"
**Cause**: Old token in AsyncStorage

**Fix**:
1. Close app completely
2. Uninstall app or clear app data
3. Restart app (will auto-clear tokens)
4. Login again

### Failure: "get_current_user called instead of get_current_driver"
**Cause**: Backend route conflict or old import

**Fix**:
1. Stop backend (Ctrl+C)
2. Kill any remaining uvicorn processes:
   ```bash
   # Windows
   taskkill /F /IM python.exe
   
   # Mac/Linux
   pkill -f uvicorn
   ```
3. Restart backend: `python main.py`
4. Clear app token and login again

### Failure: "Invalid token"
**Cause**: Backend not using driver secret

**Fix**:
1. Verify `backend/core/config.py` has:
   ```python
   DRIVER_SECRET_KEY: str = "washlink-driver-secret-key-2024-isolated"
   ```
2. Verify `backend/core/security.py` has `verify_driver_token()` function
3. Verify `backend/api/deps.py` uses `verify_driver_token()` in `get_current_driver()`
4. Hard restart backend
5. Clear app token and login again

## 🎉 Test Complete!

If all checks pass, your driver app is working correctly with isolated JWT authentication! 🚀

**Next Steps**:
- Test on physical device (update LAN IP in `api.ts`)
- Add more drivers and test multi-driver scenarios
- Test order status transitions
- Test edge cases (expired tokens, network errors, etc.)
