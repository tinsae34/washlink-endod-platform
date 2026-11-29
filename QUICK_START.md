# 🚀 Quick Start Guide - Driver App

## TL;DR - Get Running in 5 Minutes

### 1. Start Backend (Terminal 1)
```bash
cd backend
python main.py
```
✅ Wait for: `Uvicorn running on http://0.0.0.0:8000`

### 2. Create Test Driver (Terminal 2)
```bash
cd backend
python create_test_driver.py
```
✅ Note the phone number: `0951521621`

### 3. Start Driver App (Terminal 3)
```bash
cd driver
npx expo start
```
✅ Press `a` for Android or `i` for iOS

### 4. Login in App
1. **Phone**: `0951521621`
2. **Press "Send OTP"**
3. **Check Terminal 1** for OTP code (e.g., `OTP: 123456`)
4. **Enter OTP** in app
5. **Auto-login** when 6 digits entered

### 5. View Orders
- Should navigate to Orders screen automatically
- Pull to refresh to load orders
- If no orders, run: `python assign_test_order_to_driver.py`

## ✅ Success Indicators

### Backend Console Should Show:
```
INFO:api.deps:🚗 get_current_driver called!
INFO:api.deps:✅ Driver authenticated: Test Driver
INFO:     127.0.0.1:xxxxx - "GET /api/v1/drivers/my-orders HTTP/1.1" 200 OK
```

### App Console Should Show:
```
🧹 Clearing old cached token from previous app version...
✅ Old tokens cleared successfully
🔑 API Request Interceptor:
   URL: /drivers/orders
   Token exists: true
   Authorization header set
```

### App Should:
- ✅ Navigate to Orders screen after login
- ✅ Show orders (or "No orders" message)
- ✅ Allow status updates
- ✅ Show driver info in Profile tab

## ❌ If Something Goes Wrong

### "Network Error"
**Fix**: Check API URL in `driver/services/api.ts`
- Android Emulator: Should auto-use `http://10.0.2.2:8000/api/v1`
- iOS Simulator: Should auto-use `http://localhost:8000/api/v1`

### "Signature verification failed"
**Fix**: 
```bash
# Close app, then:
cd driver
npx expo start --clear
# Reopen app and login again
```

### "get_current_user called instead of get_current_driver"
**Fix**:
```bash
# Stop backend (Ctrl+C), then:
cd backend
python main.py
# Clear app and login again
```

## 📚 Detailed Guides

- **Full Setup**: See `driver/DRIVER_APP_SETUP.md`
- **Testing**: See `driver/TEST_CHECKLIST.md`
- **Technical Details**: See `DRIVER_JWT_ISOLATION_SUMMARY.md`

## 🎯 What Was Fixed

1. ✅ **Isolated Driver JWT** - Separate secret key for driver tokens
2. ✅ **Auto Token Clearing** - Old service provider tokens removed automatically
3. ✅ **Platform Support** - Works on Android/iOS emulators and physical devices
4. ✅ **Route Constraints** - Prevents route conflicts
5. ✅ **Clear Logging** - Easy to debug with detailed logs

## 🎉 You're Done!

If you see orders in the app and no errors in the console, **everything is working!** 🚀

**Next Steps**:
- Add more drivers
- Test on physical device (update LAN IP in `api.ts`)
- Customize UI/UX
- Add push notifications
- Deploy to production
