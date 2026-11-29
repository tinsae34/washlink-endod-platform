# Chapa Payment Integration Guide

## Overview
The backend has been successfully updated to support Chapa payment gateway integration based on the official Chapa API documentation (https://developer.chapa.co/).

## Changes Made

### 1. Payment Gateway Implementation (`services/payment_gateways/chapa.py`)
- ✅ Added `email` field to payment initiation payload (required by Chapa API)
- ✅ Uses `first_name` and `last_name` instead of `full_name` for better compatibility
- ✅ Implements proper transaction reference generation: `order_{order_id}_{timestamp}`
- ✅ Callback URL construction for webhook handling
- ✅ Payment verification endpoint integration
- ✅ Webhook callback handling

### 2. Payment Service Migration (`services/payment_service.py`)
**Migrated from SQLAlchemy to Beanie (MongoDB ODM)**

#### Key Updates:
- ✅ Removed all `db: Session` parameters
- ✅ Converted all database operations to async Beanie methods
- ✅ Changed `order_id` type from `int` to `str` (MongoDB ObjectId compatibility)
- ✅ Updated all methods to use `await` with Beanie operations:
  - `Payment.find_one()` - Find single payment
  - `Payment.create()` - Create new payment
  - `payment.save()` - Update existing payment
  - `Order.get()` - Get order by ID
  - `order.save()` - Update order status after payment

#### Methods Updated:
- `initiate_payment()` - Starts payment transaction
- `verify_payment()` - Verifies payment status
- `handle_callback()` - Processes webhook callbacks
- `get_payment_by_order()` - Retrieves payment by order ID
- `get_user_payments()` - Gets user's payment history
- `get_all_payments()` - Admin endpoint for all payments

### 3. Payment API Endpoints (`api/v1/endpoints/payments.py`)
- ✅ Removed all invalid `db=db` parameter calls
- ✅ Made all endpoints properly async
- ✅ Updated `order_id` parameter type to `str` for MongoDB compatibility
- ✅ All service method calls now use `await`

### 4. Configuration (`core/config.py`)
Already configured with Chapa settings:
- `CHAPA_SECRET_KEY`
- `CHAPA_PUBLIC_KEY`
- `CHAPA_WEBHOOK_SECRET`

### 5. Environment Variables (`env.example`)
- ✅ Added `CHAPA_WEBHOOK_SECRET` to example configuration

## Configuration Steps

### 1. Get Chapa API Credentials
1. Sign up at https://dashboard.chapa.co/
2. Navigate to Settings > API Keys
3. Copy your:
   - Secret Key (for server-side operations)
   - Public Key (for client-side operations)
   - Webhook Secret (for securing webhooks)

### 2. Update Environment Variables
Add to your `.env` file:
```bash
CHAPA_SECRET_KEY=CHASECK_TEST-xxxxxxxxxxxxxxxxxx
CHAPA_PUBLIC_KEY=CHAPUBK_TEST-xxxxxxxxxxxxxxxxxx
CHAPA_WEBHOOK_SECRET=your-webhook-secret-key
```

### 3. Configure Webhook URL in Chapa Dashboard
Set your webhook URL in Chapa dashboard:
```
https://your-domain.com/api/v1/payments/chapa/callback
```

## API Endpoints

### 1. Initiate Payment
```http
POST /api/v1/payments/initiate
Content-Type: application/json
Authorization: Bearer {token}

{
  "order_id": "507f1f77bcf86cd799439011",
  "payment_method": "chapa",
  "return_url": "https://your-app.com/payment-success"
}
```

**Response:**
```json
{
  "status": "success",
  "payment_url": "https://checkout.chapa.co/checkout/payment/...",
  "transaction_reference": "order_507f1f77bcf86cd799439011_1701234567",
  "message": "Payment initiated successfully",
  "payment_id": "507f1f77bcf86cd799439012"
}
```

### 2. Verify Payment
```http
GET /api/v1/payments/verify/{transaction_reference}?payment_method=chapa
Authorization: Bearer {token}
```

**Response:**
```json
{
  "status": "completed",
  "message": "Payment verified successfully",
  "amount": 500.00,
  "reference": "CHW-xxxxxxxxx"
}
```

### 3. Webhook Callback (Chapa → Your Server)
```http
POST /api/v1/payments/chapa/callback
Content-Type: application/json

{
  "status": "success",
  "trx_ref": "order_507f1f77bcf86cd799439011_1701234567",
  "amount": 500.00,
  "reference": "CHW-xxxxxxxxx",
  "currency": "ETB"
}
```

### 4. Get Payment Methods
```http
GET /api/v1/payments/methods
Authorization: Bearer {token}
```

**Response:**
```json
{
  "payment_methods": [
    {
      "id": "chapa",
      "name": "Chapa",
      "type": "chapa"
    },
    {
      "id": "telebirr",
      "name": "Telebirr",
      "type": "telebirr"
    },
    {
      "id": "cash",
      "name": "Cash on Delivery",
      "type": "cash_on_delivery"
    }
  ]
}
```

### 5. Get Order Payment
```http
GET /api/v1/payments/order/{order_id}
Authorization: Bearer {token}
```

### 6. Get My Payments
```http
GET /api/v1/payments/my-payments
Authorization: Bearer {token}
```

### 7. Get All Transactions (Admin/Manager Only)
```http
GET /api/v1/payments/transactions?status=completed&skip=0&limit=100
Authorization: Bearer {admin_token}
```

## Payment Flow

### Standard Payment Flow:
1. **User initiates payment** → `POST /api/v1/payments/initiate`
2. **Backend creates payment record** → Status: `PENDING`
3. **Backend calls Chapa API** → Gets checkout URL
4. **User redirected to Chapa** → Completes payment
5. **Chapa sends webhook** → `POST /api/v1/payments/chapa/callback`
6. **Backend updates payment** → Status: `COMPLETED`
7. **Backend updates order** → Status: `ACCEPTED`
8. **User redirected back** → To `return_url`

### Verification Flow (Optional):
1. **Frontend calls verify endpoint** → `GET /api/v1/payments/verify/{tx_ref}`
2. **Backend queries Chapa API** → Confirms payment status
3. **Backend updates records** → If not already updated by webhook
4. **Returns payment status** → To frontend

## Database Models

### Payment Model
```python
class Payment(Document):
    order_id: PydanticObjectId
    user_id: PydanticObjectId
    amount: float
    currency: str = "ETB"
    payment_method: PaymentMethod  # "chapa", "telebirr", "cash_on_delivery"
    status: PaymentStatus  # "pending", "completed", "failed", "cancelled"
    external_transaction_id: Optional[str]  # Chapa's tx_ref
    gateway_reference: Optional[str]  # Chapa's reference
    created_at: datetime
    updated_at: datetime
    completed_at: Optional[datetime]
```

## Testing

### Test Mode
Chapa provides test credentials:
- Use test API keys from dashboard
- Test card numbers available in Chapa documentation
- Webhooks work in test mode

### Production Checklist
- [ ] Replace test keys with production keys
- [ ] Configure production webhook URL
- [ ] Test webhook delivery
- [ ] Verify SSL certificate on webhook endpoint
- [ ] Monitor payment logs
- [ ] Set up error alerting

## Security Considerations

1. **API Keys**: Never commit real API keys to version control
2. **Webhook Verification**: Validate webhook signatures using `CHAPA_WEBHOOK_SECRET`
3. **HTTPS Only**: Always use HTTPS for webhook endpoints
4. **Amount Validation**: Always verify payment amount matches order amount
5. **Idempotency**: Handle duplicate webhook calls gracefully

## Troubleshooting

### Payment Initiation Fails
- Check API keys are correct
- Verify customer email is valid
- Ensure amount is positive
- Check network connectivity to Chapa API

### Webhook Not Received
- Verify webhook URL is publicly accessible
- Check Chapa dashboard webhook logs
- Ensure endpoint accepts POST requests
- Verify no firewall blocking Chapa IPs

### Payment Status Not Updating
- Check webhook endpoint logs
- Verify transaction reference matches
- Use verify endpoint as fallback
- Check database connection

## Support

- **Chapa Documentation**: https://developer.chapa.co/
- **Chapa Dashboard**: https://dashboard.chapa.co/
- **Chapa Support**: support@chapa.co

## Next Steps

1. **Configure your .env file** with Chapa credentials
2. **Test payment flow** in test mode
3. **Set up webhook URL** in Chapa dashboard
4. **Monitor logs** during testing
5. **Switch to production** when ready
