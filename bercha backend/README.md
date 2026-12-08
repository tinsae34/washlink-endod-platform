# Mesaqa Backend

Backend API for Mesaqa food ordering system with Chapa payment integration.

## Features

- Food menu management
- Order processing with automatic payment verification
- Chapa payment gateway integration
- Real-time order status updates
- Telegram bot integration
- User authentication and management

## Payment Integration

This backend integrates with **Chapa** (https://chapa.co) for payment processing, providing:

- Automatic payment verification
- No manual approval required
- Support for mobile money, bank transfers, and card payments
- Webhook-based real-time payment updates
- Secure payment processing

## Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Environment Configuration

Create a `.env` file in the backend directory with the following variables:

```env
# Database
MONGO_URI=mongodb://localhost:27017/mesaqa

# Server
PORT=5000
BASE_URL=http://localhost:5000
FRONTEND_URL=http://localhost:3000

# Chapa Payment (Required)
CHAPA_SECRET_KEY=your_chapa_secret_key
CHAPA_PUBLIC_KEY=your_chapa_public_key
CHAPA_WEBHOOK_SECRET=your_webhook_secret

# Optional
TELEGRAM_BOT_TOKEN=your_telegram_token
JWT_SECRET=your_jwt_secret
```

### 3. Chapa Setup

1. **Sign up** at [Chapa Dashboard](https://dashboard.chapa.co/)
2. **Complete verification** for your business
3. **Get API Keys** from Settings > API Keys
4. **Configure webhook** URL: `https://your-domain.com/api/orders/chapa/callback`
5. **Set test/live mode** as needed

### 4. Start the Server

```bash
# Development
npm run dev

# Production
npm start
```

## API Endpoints

### Orders

- `POST /api/orders` - Create order with payment
- `GET /api/orders/:id/verify-payment` - Verify payment status
- `GET /api/orders/:id/payment-status` - Get payment information
- `PUT /api/orders/:id/status` - Update order status
- `GET /api/orders/user/:userId` - Get user orders
- `GET /api/orders/phone/:phone` - Get orders by phone

### Payment Webhooks

- `POST /api/orders/chapa/callback` - Chapa webhook endpoint
- `GET /api/orders/chapa/return` - Payment return URL

### Other Endpoints

- `GET /api/menu` - Get menu items
- `GET /api/categories` - Get menu categories  
- `POST /api/users` - User registration
- `GET /api/admin` - Admin routes

## Payment Flow

1. **Order Creation**: Customer creates order with items and delivery address
2. **Payment Initialization**: System generates Chapa payment URL
3. **Customer Payment**: Customer pays via Chapa checkout page
4. **Automatic Verification**: Webhook receives payment confirmation
5. **Order Confirmation**: Order status automatically updates to "confirmed"
6. **Restaurant Processing**: Restaurant prepares and delivers order

## Order Statuses

- `pending` - Order created, payment pending
- `confirmed` - Payment successful, order confirmed
- `preparing` - Restaurant preparing order
- `ready` - Order ready for pickup/delivery
- `delivered` - Order completed
- `cancelled` - Order cancelled

## Payment Statuses

- `pending` - Payment not yet processed
- `completed` - Payment successful
- `failed` - Payment failed
- `cancelled` - Payment cancelled

## Security Features

- Webhook signature verification
- Secure API key handling
- Payment amount validation
- Transaction reference uniqueness
- CORS protection

## Testing

Use Chapa's test mode for development:
- Test cards and mobile numbers available in Chapa documentation
- Webhook testing with ngrok or similar tools
- Environment-specific configurations

## Production Deployment

1. Set `NODE_ENV=production`
2. Use HTTPS for all URLs
3. Configure proper webhook endpoints
4. Set up monitoring and logging
5. Use environment secrets management
