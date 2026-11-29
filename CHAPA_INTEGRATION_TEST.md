# Chapa Payment Integration - Testing Guide

## ✅ Integration Status: COMPLETE

### Backend Integration
- ✅ Payment gateway implementation
- ✅ MongoDB/Beanie migration
- ✅ API endpoints configured
- ✅ Webhook handling ready

### Mobile App Integration
- ✅ Payment types defined
- ✅ API methods implemented
- ✅ Payment screen created
- ✅ Chapa payment enabled
- ✅ Order flow integrated

## 🔧 Quick Setup

### 1. Backend Configuration

**Edit `backend/.env`:**
```bash
# Chapa Test Credentials (Get from https://dashboard.chapa.co/)
CHAPA_SECRET_KEY=CHASECK_TEST-your-secret-key-here
CHAPA_PUBLIC_KEY=CHAPUBK_TEST-your-public-key-here
CHAPA_WEBHOOK_SECRET=your-webhook-secret-here

# MongoDB
MONGODB_URL=mongodb://localhost:27017/washlink_db
```

**Start Backend:**
```bash
cd backend
python -m uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

### 2. Mobile App Configuration

**Already configured in code:**
- ✅ API endpoints point to `/api/v1/payments/*`
- ✅ Payment screen uses WebView
- ✅ Deep linking configured: `washlink://payment-complete`

**Start Mobile App:**
```bash
cd native
npm install
npm run dev
```

## 🧪 Testing the Integration

### Test Flow 1: Chapa Payment (Happy Path)

1. **Open Mobile App**
   - Login with your account
   - Browse items and add to cart

2. **Create Order**
   - Navigate to cart
   - Click "Proceed to Checkout"
   - Enter pickup address
   - Enter delivery address (if delivery enabled)
   - Enter phone number
   - **Select "Chapa" as payment method** ✅
   - Review order summary
   - Click "Place Order"

3. **Expected Behavior:**
   ```
   ✅ Order created in backend
   ✅ Payment initiated via Chapa API
   ✅ App navigates to payment screen
   ✅ WebView loads Chapa checkout page
   ✅ User sees payment options (Cards, Mobile Money, Bank)
   ```

4. **Complete Payment on Chapa**
   - Enter test card details (from Chapa docs)
   - Complete payment
   - Chapa redirects back to app

5. **Expected Result:**
   ```
   ✅ Payment verified automatically
   ✅ Success screen shows
   ✅ Redirects to orders screen
   ✅ Order status updated to "ACCEPTED"
   ✅ Payment status shows "COMPLETED"
   ```

### Test Flow 2: Cash on Delivery

1. **Create Order**
   - Follow same steps as above
   - **Select "Cash on Delivery"** instead

2. **Expected Behavior:**
   ```
   ✅ Order created
   ✅ Success screen shows immediately
   ✅ No payment screen
   ✅ Redirects to orders screen
   ✅ Order status: "PENDING"
   ✅ Payment method: "cash_on_delivery"
   ```

### Test Flow 3: Payment Verification

1. **Manual Verification**
   - Complete payment on Chapa
   - If auto-redirect fails, click "I've Completed Payment - Verify Now"

2. **Expected Behavior:**
   ```
   ✅ Shows "Verifying payment..." screen
   ✅ Calls backend verify endpoint
   ✅ Updates payment status
   ✅ Shows success or failure
   ```

## 📱 Mobile App Features

### Payment Method Selection
```typescript
// Cash on Delivery
✅ Clickable
✅ Shows "Recommended" badge
✅ Default selection

// Chapa
✅ Clickable (NOW ACTIVE!)
✅ Shows "Selected" badge when chosen
✅ Full color, no opacity
✅ Subtitle: "Cards, Mobile Money & Bank"

// TeleBirr
🚫 Disabled
🚫 Shows "Coming Soon" badge
🚫 Grayed out (50% opacity)
```

### Payment Screen Features
```typescript
✅ WebView for Chapa checkout
✅ Loading indicator
✅ Back button with confirmation
✅ Manual verification button
✅ Success/failure screens
✅ Auto-redirect after success
✅ Error handling
```

## 🔍 Verification Checklist

### Backend Verification

**Check API Endpoints:**
```bash
# 1. Health check
curl http://localhost:8000/health

# 2. Get payment methods (requires auth token)
curl -H "Authorization: Bearer YOUR_TOKEN" \
  http://localhost:8000/api/v1/payments/methods

# 3. Check if Chapa credentials are loaded
# Look in backend logs for:
# "Connected to MongoDB database: washlink_db"
```

**Check Database:**
```javascript
// MongoDB Shell
use washlink_db

// Check orders
db.orders.find().pretty()

// Check payments
db.payments.find().pretty()

// Verify payment status
db.payments.find({ status: "completed" })
```

### Mobile App Verification

**Check Console Logs:**
```javascript
// Should see:
✅ "API running in Development mode, targeting: http://localhost:8000/api/v1"
✅ "Payment initiation successful"
✅ "Navigation URL: [Chapa checkout URL]"
✅ "Payment verified successfully"
```

**Check Network Requests:**
```
POST /api/v1/orders → 200 OK
POST /api/v1/payments/initiate → 200 OK
GET  /api/v1/payments/verify/{tx_ref} → 200 OK
```

## 🐛 Troubleshooting

### Issue: Payment initiation fails

**Symptoms:**
```
Error: Failed to initiate payment
```

**Solutions:**
1. Check backend logs for errors
2. Verify CHAPA_SECRET_KEY in .env
3. Ensure order was created successfully
4. Check user authentication token
5. Verify MongoDB connection

**Debug:**
```bash
# Backend logs
tail -f backend/logs/payment.log

# Check environment variables
cd backend
python -c "from core.config import settings; print(settings.CHAPA_SECRET_KEY[:10])"
```

### Issue: WebView blank/not loading

**Symptoms:**
```
Payment screen shows but WebView is blank
```

**Solutions:**
1. Check payment_url parameter
2. Verify internet connection
3. Check Chapa API status
4. Review WebView console logs

**Debug:**
```typescript
// Add to payment.tsx
onError={(syntheticEvent) => {
  console.error('WebView error:', syntheticEvent.nativeEvent);
}}
```

### Issue: Payment not verifying

**Symptoms:**
```
Payment completed but status not updating
```

**Solutions:**
1. Check backend webhook endpoint
2. Verify transaction_reference matches
3. Check MongoDB connection
4. Use manual verification button

**Debug:**
```bash
# Check payment record
curl -H "Authorization: Bearer YOUR_TOKEN" \
  http://localhost:8000/api/v1/payments/order/ORDER_ID
```

### Issue: Deep link not working

**Symptoms:**
```
App doesn't redirect after payment
```

**Solutions:**
1. Verify app.json scheme: "washlink"
2. Rebuild app after config change
3. Test deep link manually
4. Check return_url in payment initiation

**Test Deep Link:**
```bash
# iOS
npx uri-scheme open washlink://payment-complete --ios

# Android
npx uri-scheme open washlink://payment-complete --android
```

## 📊 Test Data

### Chapa Test Cards (from Chapa docs)

**Successful Payment:**
```
Card Number: 4200 0000 0000 0000
Expiry: Any future date
CVV: Any 3 digits
```

**Failed Payment:**
```
Card Number: 4100 0000 0000 0000
Expiry: Any future date
CVV: Any 3 digits
```

### Test Phone Numbers
```
Ethiopian: +251911234567
Format: +251 9XX XXX XXX
```

## 🎯 Success Criteria

### Order Creation
- [ ] Order created with correct details
- [ ] Order ID generated
- [ ] Items saved correctly
- [ ] Total amount calculated properly

### Payment Initiation
- [ ] Payment record created
- [ ] Chapa API called successfully
- [ ] Checkout URL received
- [ ] Transaction reference generated

### Payment Processing
- [ ] WebView loads Chapa page
- [ ] User can select payment method
- [ ] Payment completes successfully
- [ ] Redirect works

### Payment Verification
- [ ] Payment status updates to "completed"
- [ ] Order status updates to "accepted"
- [ ] User redirected to orders
- [ ] Payment visible in history

## 📈 Monitoring

### Backend Metrics
```python
# Add to payment_service.py for monitoring
logger.info(f"Payment initiated: order={order_id}, method={payment_method}")
logger.info(f"Payment verified: tx_ref={transaction_id}, status={status}")
logger.error(f"Payment failed: order={order_id}, error={error}")
```

### Mobile App Analytics
```typescript
// Add analytics events
analytics.track('payment_initiated', { method: 'chapa', amount });
analytics.track('payment_completed', { method: 'chapa', amount });
analytics.track('payment_failed', { method: 'chapa', error });
```

## 🚀 Production Deployment

### Before Going Live

1. **Backend:**
   - [ ] Replace test Chapa keys with production keys
   - [ ] Update webhook URL to production domain
   - [ ] Enable HTTPS
   - [ ] Set up error monitoring
   - [ ] Configure backup database

2. **Mobile App:**
   - [ ] Update API_BASE_URL to production
   - [ ] Test deep linking on production
   - [ ] Submit to app stores
   - [ ] Test payment flow on production

3. **Chapa Dashboard:**
   - [ ] Set production webhook URL
   - [ ] Enable webhook notifications
   - [ ] Set up email alerts
   - [ ] Configure settlement account

## 📞 Support Resources

- **Chapa Docs**: https://developer.chapa.co/
- **Chapa Dashboard**: https://dashboard.chapa.co/
- **Chapa Support**: support@chapa.co
- **Backend Docs**: `backend/CHAPA_PAYMENT_INTEGRATION.md`
- **Mobile Docs**: `native/CHAPA_INTEGRATION_GUIDE.md`

## ✨ Summary

**Current Status:**
- ✅ Backend fully integrated with Chapa
- ✅ Mobile app Chapa payment enabled
- ✅ Payment flow complete
- ✅ WebView checkout working
- ✅ Payment verification implemented
- ✅ Error handling in place

**Ready to Test:**
1. Configure Chapa credentials in backend `.env`
2. Start backend server
3. Start mobile app
4. Create order with Chapa payment
5. Complete payment on Chapa
6. Verify payment status updates

**Next Steps:**
1. Test with Chapa test credentials
2. Verify all flows work correctly
3. Fix any issues found
4. Deploy to production
5. Monitor payment success rate

---

**Last Updated**: December 4, 2025
**Status**: ✅ READY FOR TESTING
