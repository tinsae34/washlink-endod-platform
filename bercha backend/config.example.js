// Environment Configuration Template
// Copy this file to .env and fill in your actual values

module.exports = {
  // Database Configuration
  MONGO_URI: 'mongodb://localhost:27017/mesaqa',
  
  // Server Configuration  
  PORT: 5000,
  BASE_URL: 'http://localhost:5000',
  FRONTEND_URL: 'http://localhost:3000',
  
  // Chapa Payment Configuration
  // Get these from your Chapa dashboard: https://dashboard.chapa.co/
  CHAPA_SECRET_KEY: 'your_chapa_secret_key_here',
  CHAPA_PUBLIC_KEY: 'your_chapa_public_key_here', 
  CHAPA_WEBHOOK_SECRET: 'your_chapa_webhook_secret_here', // Optional but recommended
  
  // Telegram Bot Configuration (if applicable)
  TELEGRAM_BOT_TOKEN: 'your_telegram_bot_token_here',
  
  // JWT Secret (if using authentication)
  JWT_SECRET: 'your_jwt_secret_here'
};

/*
How to set up Chapa:

1. Sign up at https://dashboard.chapa.co/
2. Complete your business verification
3. Navigate to Settings > API Keys
4. Copy your Public Key and Secret Key
5. Set up webhook URL: http://your-domain.com/api/orders/chapa/callback
6. (Optional) Generate a webhook secret for security

Environment Variables needed in .env:
CHAPA_SECRET_KEY=your_secret_key
CHAPA_PUBLIC_KEY=your_public_key  
CHAPA_WEBHOOK_SECRET=your_webhook_secret
BASE_URL=your_backend_url
FRONTEND_URL=your_frontend_url
*/
