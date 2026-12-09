# Mesaqa - Food Delivery Telegram Mini App 🍕

A modern, feature-rich food delivery platform built as a Telegram Mini App with React, Vite, and Tailwind CSS.

[![React](https://img.shields.io/badge/React-18.3-blue.svg)](https://reactjs.org/)
[![Vite](https://img.shields.io/badge/Vite-6.0-646CFF.svg)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.3-38B2AC.svg)](https://tailwindcss.com/)
[![Telegram](https://img.shields.io/badge/Telegram-Mini_App-26A5E4.svg)](https://core.telegram.org/bots/webapps)

## ✨ Features

### Core Functionality
- 🍽️ Browse menu by categories with search
- 🛒 Smart shopping cart with optimistic updates
- 💳 Chapa payment integration
- 📱 Progressive Web App (PWA) - Installable
- 🔐 Telegram-based authentication
- 📍 Delivery address management
- 📦 Real-time order tracking
- ⭐ Rating and review system (coming soon)

### User Experience
- 🎨 Modern, clean UI with orange branding
- 🌙 Loading skeletons for better perceived performance
- 🔔 Toast notifications for feedback
- 📲 Mobile-first responsive design
- 🌐 Offline support via service worker
- 🔍 Instant search with debouncing

### Developer Experience
- 🧩 Reusable component library
- 🎣 Custom React hooks (useApi, useToast)
- ⚡ Fast development with Vite HMR
- 📝 Comprehensive documentation
- 🧪 Testing setup ready
- 🚀 Easy deployment scripts

## 🚀 Quick Start

### Development Setup

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

### Environment Setup

Create a `.env` file based on `.env.example`:

```env
VITE_API_BASE_URL=https://api.msaqa.com/api
VITE_UPLOADS_BASE_URL=https://api.msaqa.com
VITE_ENV=development
VITE_ENABLE_PWA=true
VITE_ENABLE_NOTIFICATIONS=true
```

## 📱 Deployment

### Quick Deploy

For detailed deployment instructions, see [QUICK_DEPLOY.md](QUICK_DEPLOY.md)

**VPS (Yegarahost):**
```bash
./deploy-vps.sh msaqa.yourdomain.com YOUR_VPS_IP root
```

**cPanel:**
```powershell
.\deploy-cpanel.ps1
```

### Manual Deploy

See [DEPLOYMENT_TELEGRAM_MINIAPP.md](DEPLOYMENT_TELEGRAM_MINIAPP.md) for complete deployment guide.

## 🏗️ Project Structure

```
msaqa-public/
├── public/                      # Static assets
│   ├── manifest.json           # PWA manifest
│   └── sw.js                   # Service worker
├── src/
│   ├── components/             # Reusable UI components
│   │   ├── Button.jsx          # Button component with variants
│   │   ├── Card.jsx            # Card component with sub-components
│   │   ├── EmptyState.jsx      # Empty state displays
│   │   ├── Layout.jsx          # App layout wrapper
│   │   ├── SearchBar.jsx       # Search input with debouncing
│   │   ├── Skeleton.jsx        # Loading skeletons
│   │   ├── Toast.jsx           # Toast notifications
│   │   └── ToastContainer.jsx  # Toast manager
│   ├── config/                 # App configuration
│   │   └── index.js            # Centralized config
│   ├── context/                # React Context
│   │   └── AppContext.jsx      # Global state management
│   ├── hooks/                  # Custom React hooks
│   │   ├── useApi.js           # API calls with loading states
│   │   └── useToast.js         # Toast notifications hook
│   ├── pages/                  # Page components
│   │   ├── Auth.jsx            # Login/Register
│   │   ├── Cart.jsx            # Shopping cart
│   │   ├── Checkout.jsx        # Order checkout
│   │   ├── Home.jsx            # Home page
│   │   ├── Menu.jsx            # Menu browsing
│   │   ├── Orders.jsx          # Order history
│   │   ├── OrderStatus.jsx     # Order tracking
│   │   ├── OrderSuccess.jsx    # Order confirmation
│   │   └── Profile.jsx         # User profile
│   ├── services/               # API services
│   │   ├── api.js              # API client & endpoints
│   │   └── telegramAuth.js     # Telegram WebApp integration
│   ├── utils/                  # Utility functions
│   │   ├── errorHandler.js     # Error handling utilities
│   │   └── registerServiceWorker.js # PWA service worker
│   ├── App.jsx                 # Main app component
│   ├── main.jsx               # App entry point
│   └── index.css              # Global styles
├── .env.example               # Environment variables template
├── .htaccess                  # Apache config (for cPanel)
├── deploy-cpanel.ps1          # cPanel deployment script
├── deploy-vps.sh              # VPS deployment script
├── package.json               # Dependencies
├── vite.config.js             # Vite configuration
├── DEPLOYMENT_TELEGRAM_MINIAPP.md  # Deployment guide
├── IMPROVEMENTS_PLAN.md       # Roadmap & improvements
├── IMPROVEMENTS_SUMMARY.md    # What's been built
├── QUICK_DEPLOY.md           # Quick start deploy
├── TESTING_GUIDE.md          # Testing setup
└── README.md                 # This file
```

## 🛠️ Tech Stack

### Frontend
- **React 18** - UI library with hooks
- **Vite 6** - Next generation build tool
- **Tailwind CSS 3** - Utility-first CSS framework
- **React Router 7** - Client-side routing
- **Axios** - HTTP client with interceptors
- **Lucide React** - Beautiful icon library

### Integration
- **Telegram Bot API** - Mini App platform
- **Telegram WebApp SDK** - Native integration
- **Service Worker** - PWA & offline support

### Backend (Separate Repository)
- **FastAPI** - Modern Python web framework
- **MongoDB** - NoSQL database
- **Chapa** - Ethiopian payment gateway
- **Redis** - Caching layer (planned)

## 📚 Documentation

- **[QUICK_DEPLOY.md](QUICK_DEPLOY.md)** - Start here for deployment
- **[DEPLOYMENT_TELEGRAM_MINIAPP.md](DEPLOYMENT_TELEGRAM_MINIAPP.md)** - Complete deployment guide
- **[IMPROVEMENTS_PLAN.md](IMPROVEMENTS_PLAN.md)** - Future improvements & roadmap
- **[IMPROVEMENTS_SUMMARY.md](IMPROVEMENTS_SUMMARY.md)** - What we've built
- **[TESTING_GUIDE.md](TESTING_GUIDE.md)** - Testing setup & best practices
- **[BACKEND_IMPROVEMENTS.md](../backend/BACKEND_IMPROVEMENTS.md)** - Backend enhancements

## 🧪 Testing

Setup testing (optional):

```bash
# Install testing dependencies
npm install -D vitest @vitest/ui @testing-library/react @playwright/test msw

# Run unit tests
npm test

# Run E2E tests
npm run test:e2e
```

See [TESTING_GUIDE.md](TESTING_GUIDE.md) for complete testing documentation.

## 🔧 Configuration

### Telegram Bot Setup

1. Create bot with [@BotFather](https://t.me/BotFather)
2. Get your bot token
3. Set Menu Button:
   - Send `/mybots` to @BotFather
   - Select your bot → Menu Button
   - Set URL: `https://msaqa.yourdomain.com`

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `VITE_API_BASE_URL` | Backend API URL | `https://api.msaqa.com/api` |
| `VITE_UPLOADS_BASE_URL` | Media server URL | `https://api.msaqa.com` |
| `VITE_ENV` | Environment | `development` |
| `VITE_ENABLE_PWA` | Enable PWA features | `true` |
| `VITE_ENABLE_NOTIFICATIONS` | Enable push notifications | `true` |

## 🎨 Component Library

### Buttons
```jsx
import Button from './components/Button';

<Button variant="primary" size="lg" loading={isLoading}>
  Add to Cart
</Button>
```

### Cards
```jsx
import Card from './components/Card';

<Card hover shadow="md">
  <Card.Header>
    <Card.Title>Pizza Margherita</Card.Title>
  </Card.Header>
  <Card.Body>{content}</Card.Body>
</Card>
```

### Toast Notifications
```jsx
import { useToast } from './hooks/useToast';

const toast = useToast();
toast.success('Order placed!');
toast.error('Something went wrong');
```

### API Calls
```jsx
import { useApi } from './hooks/useApi';

const { data, loading, error } = useApi(
  () => menuAPI.getMenu(),
  { immediate: true }
);
```

## 🌟 Key Features Explained

### Progressive Web App (PWA)
- Installable on mobile devices
- Offline support via service worker
- App-like experience
- Push notifications ready

### Telegram Integration
- Seamless authentication via Telegram
- Native look and feel
- Main button integration
- Back button support

### Performance
- Code splitting for faster loads
- Lazy loading of images
- Debounced search
- Optimistic UI updates
- Asset caching

### Security
- HTTPS enforced
- CSP headers configured
- XSS protection
- Secure token storage
- API request authentication

## 🚀 Deployment Checklist

Before deploying:

- [ ] Set environment variables
- [ ] Build application (`npm run build`)
- [ ] Configure domain DNS
- [ ] Setup SSL certificate
- [ ] Upload files to server
- [ ] Configure Nginx/.htaccess
- [ ] Test website loads
- [ ] Configure Telegram bot
- [ ] Test Mini App in Telegram
- [ ] Monitor errors and performance

## 🐛 Troubleshooting

### Common Issues

**404 on page refresh**
- Check `.htaccess` or Nginx `try_files` configuration

**SSL certificate error**
- Run `sudo certbot --nginx -d yourdomain.com` (VPS)
- Or check SSL/TLS Status in cPanel

**Mini App won't load**
- Verify HTTPS is enabled
- Check X-Frame-Options header
- Confirm Telegram bot URL is correct

**API calls failing**
- Check CORS configuration on backend
- Verify API_BASE_URL in .env
- Check browser console for errors

See [DEPLOYMENT_TELEGRAM_MINIAPP.md](DEPLOYMENT_TELEGRAM_MINIAPP.md) for detailed troubleshooting.

## 📈 Performance Metrics

Target metrics:
- First Contentful Paint: < 1.5s
- Largest Contentful Paint: < 2.5s
- Time to Interactive: < 3.5s
- Lighthouse Score: > 90

## 🤝 Contributing

When contributing:
1. Follow existing code patterns
2. Use provided components and hooks
3. Write tests for new features
4. Update documentation
5. Test in Telegram Mini App

## 📄 License

This project is part of the WashLink/Mesaqa platform.

## 🙏 Acknowledgments

- Telegram Bot API for Mini Apps platform
- React team for excellent framework
- Vite team for blazing fast tooling
- Tailwind CSS for utility-first CSS

## 📞 Support

For issues or questions:
1. Check documentation in this repo
2. Review [Telegram Mini Apps docs](https://core.telegram.org/bots/webapps)
3. Check browser console for errors
4. Review server logs

## 🎯 Roadmap

See [IMPROVEMENTS_PLAN.md](IMPROVEMENTS_PLAN.md) for detailed roadmap.

**Coming Soon:**
- React Query integration
- Dark mode
- Multi-language (Amharic)
- Rating system
- Loyalty program
- Advanced order tracking

---

Built with ❤️ for Mesaqa food delivery platform

**Ready to deploy?** → Start with [QUICK_DEPLOY.md](QUICK_DEPLOY.md)
