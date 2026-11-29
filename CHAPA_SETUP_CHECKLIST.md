# Chapa Payment Integration - Setup Checklist

## ✅ Completed Integration

### Backend (FastAPI)
- ✅ Chapa payment gateway implementation (`backend/services/payment_gateways/chapa.py`)
- ✅ Payment service migrated to Beanie/MongoDB (`backend/services/payment_service.py`)
- ✅ Payment API endpoints (`backend/api/v1/endpoints/payments.py`)
- ✅ Environment configuration (`backend/core/config.py`)
- ✅ Documentation (`backend/CHAPA_PAYMENT_INTEGRATION.md`)

### Mobile App (React Native Expo)
- ✅ Payment types and interfaces (`native/services/api.ts`)
- ✅ Payment API methods in ApiService
- ✅ Payment screen with WebView (`native/app/payment.tsx`)
- ✅ Order creation with payment flow (`native/app/create-order.tsx`)
- ✅ Documentation (`native/CHAPA_INTEGRATION_GUIDE.md`)

## 🔧 Configuration Required

### 1. Backend Configuration

**File: `backend/.env`**
```bash
# Add these Chapa credentials
CHAPA_SECRET_KEY=CHASECK_TEST-your-test-key-here
CHAPA_PUBLIC_KEY=CHAPUBK_TEST-your-test-key-here
CHAPA_WEBHOOK_SECRET=your-webhook-secret-here
```

**Get credentials from:**
1. Sign up at https://dashboard.chapa.co/
2. Navigate to Settings > API Keys
3. Copy Secret Key, Public Key, and Webhook Secret

### 2. Chapa Dashboard Configuration

**Webhook URL:**
```
https://your-domain.com/api/v1/payments/chapa/callback
```

Set this in Chapa Dashboard > Settings > Webhooks

### 3. Mobile App Configuration

**File: `native/app.json`**
```json
{
  "expo": {
    "scheme": "washlink",
    "ios": {
      "bundleIdentifier": "com.washlink.app"
    },
    "android": {
      "package": "com.washlink.app"
    }
  }
}
```

## 🧪 Testing Steps

### Backend Testing

1. **Start Backend Server:**
```bash
cd backend
python -m uvicorn main:app --reload
```

2. **Test Payment Initiation:**
```bash
curl -X POST http://localhost:8000/api/v1/payments/initiate \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "order_id": "ORDER_ID",
    "payment_method": "chapa",
    "return_url": "https://your-app.com/payment-success"
  }'
```

3. **Test Payment Verification:**
```bash
curl -X GET "http://localhost:8000/api/v1/payments/verify/TX_REF?payment_method=chapa" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Mobile App Testing

1. **Install Dependencies:**
```bash
cd native
npm install
```

2. **Start Expo:**
```bash
npm run dev
```

3. **Test Payment Flow:**
   - Create an order
   - Select "Chapa" as payment method
   - Complete order
   - Verify redirect to payment screen
   - Complete payment on Chapa
   - Verify redirect back to app
   - Check order status

## 📱 Payment Flow

```
User Journey:
1. Browse items → Add to cart
2. Proceed to checkout
3. Enter addresses
4. Select payment method: Chapa
5. Review order
6. Submit order
7. Redirect to Chapa payment page (WebView)
8. Complete payment
9. Redirect back to app
10. Payment verified
11. View order in "My Orders"
```

## 🔍 Verification

### Backend Verification
- [ ] Backend server running
- [ ] Chapa credentials configured
- [ ] Payment endpoints accessible
- [ ] Database connected (MongoDB)
- [ ] Webhook endpoint accessible

### Mobile App Verification
- [ ] App builds successfully
- [ ] API connection working
- [ ] Payment screen displays
- [ ] WebView loads Chapa page
- [ ] Deep linking configured
- [ ] Payment verification works

## 🐛 Troubleshooting

### Backend Issues

**Problem: Payment initiation fails**
```
Solution:
- Check CHAPA_SECRET_KEY in .env
- Verify order exists in database
- Check user authentication
- Review backend logs
```

**Problem: Webhook not received**
```
Solution:
- Verify webhook URL in Chapa dashboard
- Ensure endpoint is publicly accessible
- Check firewall settings
- Review webhook logs in Chapa dashboard
```

### Mobile App Issues

**Problem: Payment screen blank**
```
Solution:
- Check payment_url parameter
- Verify WebView permissions
- Check network connectivity
- Review console logs
```

**Problem: Deep link not working**
```
Solution:
- Verify app.json scheme configuration
- Test deep link manually
- Check return_url in payment initiation
- Rebuild app after configuration change
```

## 📊 Monitoring

### Backend Logs
```bash
# Watch payment logs
tail -f backend/logs/payment.log

# Check error logs
tail -f backend/logs/error.log
```

### Mobile App Logs
```bash
# Expo logs
npx expo start

# React Native logs
npx react-native log-android
npx react-native log-ios
```

## 🚀 Deployment

### Backend Deployment
1. Set production Chapa credentials
2. Update webhook URL to production domain
3. Enable HTTPS
4. Deploy to production server
5. Test payment flow

### Mobile App Deployment
1. Update API_BASE_URL to production
2. Build production app
3. Submit to app stores
4. Test deep linking
5. Monitor payment success rate

## 📈 Next Steps

### Recommended Enhancements
- [ ] Add payment history screen
- [ ] Implement refund functionality
- [ ] Add payment receipts
- [ ] Set up payment analytics
- [ ] Add push notifications for payment status
- [ ] Implement retry logic for failed payments
- [ ] Add payment method management
- [ ] Create admin dashboard for payments

### Optional Features
- [ ] Multiple payment methods (Telebirr)
- [ ] Saved payment methods
- [ ] Payment reminders
- [ ] Partial payments
- [ ] Payment plans
- [ ] Discount codes
- [ ] Loyalty points

## 📞 Support

### Chapa Support
- **Documentation**: https://developer.chapa.co/
- **Dashboard**: https://dashboard.chapa.co/
- **Email**: support@chapa.co

### Technical Support
- **Backend Docs**: `backend/CHAPA_PAYMENT_INTEGRATION.md`
- **Mobile Docs**: `native/CHAPA_INTEGRATION_GUIDE.md`

## ✨ Features Implemented

### Payment Methods
- ✅ Chapa (Mobile Money, Cards, Bank Transfer)
- ✅ Telebirr (Ethiopian Mobile Money)
- ✅ Cash on Delivery

### Payment Features
- ✅ Payment initiation
- ✅ Payment verification
- ✅ Webhook handling
- ✅ Payment history
- ✅ Order-payment linking
- ✅ Real-time status updates

### Security Features
- ✅ JWT authentication
- ✅ HTTPS only
- ✅ Webhook signature verification
- ✅ Server-side validation
- ✅ No sensitive data in app

### User Experience
- ✅ Multi-step checkout
- ✅ Clear payment flow
- ✅ Loading states
- ✅ Success/failure screens
- ✅ Manual verification option
- ✅ Error handling

## 🎯 Success Criteria

- [ ] Users can create orders
- [ ] Users can select Chapa payment
- [ ] Payment page loads correctly
- [ ] Users can complete payment
- [ ] Payment status updates correctly
- [ ] Orders show correct payment status
- [ ] Webhooks process successfully
- [ ] No payment data leaks
- [ ] Error messages are clear
- [ ] Success rate > 95%

---

**Status**: ✅ Integration Complete - Ready for Testing

**Last Updated**: December 4, 2025
