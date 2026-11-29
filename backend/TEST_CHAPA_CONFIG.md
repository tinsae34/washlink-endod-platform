# Chapa Configuration Test Guide

## Common 400 Bad Request Causes

### 1. Invalid or Missing API Key
**Check your `.env` file:**
```bash
CHAPA_SECRET_KEY=CHASECK_TEST-xxxxxxxxxx  # Must start with CHASECK_TEST- for test mode
CHAPA_PUBLIC_KEY=CHAPUBK_TEST-xxxxxxxxxx  # Must start with CHAPUBK_TEST- for test mode
CHAPA_WEBHOOK_SECRET=your-webhook-secret
```

### 2. Invalid Email Format
- Email must be a valid email address
- Cannot be null or empty
- **Fixed**: Now defaults to "customer@washlink.com" if not provided

### 3. Invalid Amount
- Must be a positive number
- **Fixed**: Now converted to string as Chapa expects

### 4. Invalid Phone Number Format
- Ethiopian format: +251XXXXXXXXX or 09XXXXXXXX
- **Fixed**: Defaults to "0911000000"

### 5. Invalid Return URL
- Deep links (washlink://) are not accepted by Chapa for return_url
- **Fixed**: Only HTTP/HTTPS URLs are sent as return_url

## Testing Steps

### Step 1: Verify Chapa Credentials

**Check if credentials are loaded:**
```bash
cd backend
python -c "from core.config import settings; print('Secret Key:', settings.CHAPA_SECRET_KEY[:20] if settings.CHAPA_SECRET_KEY else 'NOT SET')"
```

**Expected output:**
```
Secret Key: CHASECK_TEST-xxxxxxx
```

### Step 2: Test Payment Initiation

**Create a test script:**
```python
# test_chapa.py
import asyncio
from services.payment_gateways.chapa import ChapaPaymentGateway
from core.config import settings

async def test_chapa():
    gateway = ChapaPaymentGateway(
        secret_key=settings.CHAPA_SECRET_KEY,
        public_key=settings.CHAPA_PUBLIC_KEY,
        webhook_secret=settings.CHAPA_WEBHOOK_SECRET
    )
    
    customer_data = {
        "email": "test@example.com",
        "first_name": "Test",
        "last_name": "User",
        "phone_number": "0911234567"
    }
    
    try:
        result = await gateway.initiate_payment(
            amount=100.0,
            order_id="test123",
            return_url="https://your-domain.com",
            customer_data=customer_data
        )
        print("Success:", result)
    except Exception as e:
        print("Error:", str(e))

asyncio.run(test_chapa())
```

**Run test:**
```bash
cd backend
python test_chapa.py
```

### Step 3: Check Backend Logs

**Look for these log messages:**
```
INFO: Initiating Chapa payment with payload: {...}
INFO: Chapa API response status: 200
INFO: Chapa API response data: {...}
```

**If you see 400 error:**
```
ERROR: Chapa API error: 400 - {"message": "..."}
```

The error message will tell you exactly what's wrong.

## Common Fixes

### Fix 1: Get Valid Chapa Test Credentials

1. Go to https://dashboard.chapa.co/
2. Sign up or login
3. Navigate to **Settings > API Keys**
4. Copy **Test Secret Key** and **Test Public Key**
5. Update your `.env` file

### Fix 2: Use HTTP Return URL for Testing

Instead of:
```typescript
return_url: 'washlink://payment-complete'
```

Use:
```typescript
return_url: 'https://your-backend-url.com/payment-success'
```

Or remove return_url entirely for testing:
```typescript
return_url: undefined
```

### Fix 3: Ensure Valid Customer Data

The mobile app should send:
```typescript
{
  order_id: "674f...",
  payment_method: "chapa",
  return_url: "https://your-domain.com"  // HTTP URL, not deep link
}
```

## Updated Payload Format

The backend now sends this to Chapa:
```json
{
  "amount": "100.00",
  "currency": "ETB",
  "email": "customer@washlink.com",
  "first_name": "John",
  "last_name": "Doe",
  "phone_number": "0911234567",
  "tx_ref": "washlink-674f1234-1701234567",
  "customization": {
    "title": "WashLink Laundry Service",
    "description": "Payment for order #674f1234"
  }
}
```

**Note:** `callback_url` and `return_url` are only added if valid HTTP URLs are provided.

## Debugging Checklist

- [ ] Chapa credentials are set in `.env`
- [ ] Secret key starts with `CHASECK_TEST-`
- [ ] Email is valid format
- [ ] Amount is positive number
- [ ] Phone number is valid Ethiopian format
- [ ] Return URL is HTTP/HTTPS (not deep link)
- [ ] Backend logs show the payload being sent
- [ ] Backend logs show Chapa's error response

## Quick Fix for Mobile App

Update the payment initiation to not send deep link:
```typescript
// In create-order.tsx
const paymentResponse = await apiService.initiatePayment({
  order_id: order.id,
  payment_method: orderForm.payment_method,
  // Remove or comment out return_url for now
  // return_url: 'washlink://payment-complete',
});
```

This will allow Chapa to initialize the payment without the deep link issue.

## Expected Successful Response

```json
{
  "status": "success",
  "payment_url": "https://checkout.chapa.co/checkout/payment/...",
  "transaction_reference": "washlink-674f1234-1701234567",
  "message": "Payment initiated successfully"
}
```

## Next Steps After Fix

1. Test payment initiation
2. Open payment URL in browser/WebView
3. Complete test payment with Chapa test card
4. Verify payment status updates
5. Then add back deep link support

---

**Last Updated**: December 4, 2025
