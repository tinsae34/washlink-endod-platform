# Bercha - Fresh Khat Delivery Frontend

A React-based frontend for the Bercha khat delivery platform, matching the design shown in the reference screenshot.

## 🎨 Design Reference

Based on the screenshot showing:
- **Header**: "Bercha" with cart icon
- **Greeting Banner**: "Hi, Loly! 👋 Premium Khat delivered fresh 🌿" with Menu button
- **Hero Section**: "Premium Bercha - Fresh Khat delivered fast" with woman in hijab holding khat
- **Categories**: Awad, Mismar, Beleche, Hernia (with leaf icons)
- **Special Offers**: Product cards with 20% OFF badges
- **Bottom Navigation**: Home, Menu, Cart, Orders, Profile icons

## 🚀 Features

- Browse khat categories (Awad, Mismar, Beleche, Hernia)
- View products with images, prices, and discounts
- Add items to cart
- Place orders
- Track order status
- User profile management

## 🛠️ Tech Stack

- **React 18** - UI library
- **Vite** - Build tool
- **React Router** - Navigation
- **Tailwind CSS** - Styling
- **Axios** - API calls
- **Lucide React** - Icons

## 📁 Project Structure

```
src/
├── components/          # Reusable components
│   ├── Layout.jsx      # Main layout with nav
│   ├── Header.jsx      # Top header with cart
│   ├── BottomNav.jsx   # Bottom navigation
│   ├── CategoryCard.jsx
│   ├── ProductCard.jsx
│   └── ...
├── pages/              # Page components
│   ├── Home.jsx        # Main landing page
│   ├── Menu.jsx        # Products listing
│   ├── Cart.jsx        # Shopping cart
│   ├── Orders.jsx      # Order history
│   ├── Profile.jsx     # User profile
│   └── ...
├── context/            # State management
│   └── AppContext.jsx  # Global app state
├── services/           # API services
│   └── api.js          # API calls
├── utils/              # Utility functions
├── App.jsx             # Root component
├── main.jsx            # Entry point
└── index.css           # Global styles
```

## 🎨 Color Scheme

```css
Primary Green:   #10B981  /* Emerald green - main brand color */
Secondary Green: #059669  /* Dark green - hover states */
Dark Green:      #064E3B  /* Very dark - text/accents */
Light Green:     #D1FAE5  /* Light backgrounds */
Cream:           #F0FDF4  /* Very light backgrounds */
```

## 📱 Pages to Build

### 1. Home Page
- Welcome banner with user greeting
- Hero section with image
- Category carousel (Awad, Mismar, Beleche, Hernia)
- Special offers section
- Featured products

### 2. Menu/Products Page
- Category filters
- Product grid with:
  - Product image
  - Name
  - Price
  - Discount badge
  - Add to cart button
- Search functionality

### 3. Cart Page
- Cart items list
- Quantity controls
- Total calculation
- Checkout button
- Empty cart state

### 4. Orders Page
- Order history
- Order status (Pending, Processing, Delivered)
- Order details
- Reorder functionality

### 5. Profile Page
- User information
- Order history link
- Address management
- Logout button

## 🔌 API Integration

Backend base URL: `http://localhost:5000/api`

### Endpoints:

```javascript
// Categories
GET    /api/category           // Get all categories
POST   /api/category           // Create category (admin)

// Products (Menu)
GET    /api/menu               // Get all products
GET    /api/menu/:id           // Get single product
POST   /api/menu               // Create product (admin)
PUT    /api/menu/:id           // Update product
DELETE /api/menu/:id           // Delete product

// Orders
GET    /api/order              // Get user orders
POST   /api/order              // Create order
GET    /api/order/:id          // Get order details
PUT    /api/order/:id/status   // Update order status

// User
POST   /api/user/register      // Register
POST   /api/user/login         // Login
GET    /api/user/profile       // Get profile
PUT    /api/user/profile       // Update profile

// Cart (local state or backend)
// Shopping cart can be managed in frontend state
```

## 🎯 Key Features to Implement

### 1. Product Categories
```javascript
const categories = [
  { id: 1, name: 'Awad', icon: '🌿', image: '/categories/awad.jpg' },
  { id: 2, name: 'Mismar', icon: '🌿', image: '/categories/mismar.jpg' },
  { id: 3, name: 'Beleche', icon: '🌿', image: '/categories/beleche.jpg' },
  { id: 4, name: 'Hernia', icon: '🌿', image: '/categories/hernia.jpg' },
];
```

### 2. Shopping Cart
- Add/remove items
- Update quantities
- Calculate totals
- Persist in localStorage

### 3. User Authentication
- Login/Register
- JWT token storage
- Protected routes
- Auto-login on refresh

### 4. Order Management
- Create orders
- View order history
- Track delivery status
- Reorder previous orders

## 🚀 Getting Started

1. Install dependencies:
```bash
cd "C:\Dev\washlink-native\washlink-Endode\Bercha_frontend"
npm install
```

2. Create `.env` file:
```env
VITE_API_URL=http://localhost:5000/api
VITE_UPLOADS_URL=http://localhost:5000/uploads
```

3. Start development server:
```bash
npm run dev
```

4. Build for production:
```bash
npm run build
```

## 📋 Implementation Priority

### Phase 1: Core Structure (Day 1)
- [x] Project setup
- [ ] Layout component with bottom navigation
- [ ] Home page with hero and categories
- [ ] API service setup
- [ ] Context for global state

### Phase 2: Product Display (Day 2)
- [ ] Menu/Products page
- [ ] Category filtering
- [ ] Product cards with images
- [ ] Product detail modal

### Phase 3: Cart & Orders (Day 3)
- [ ] Shopping cart page
- [ ] Add to cart functionality
- [ ] Checkout flow
- [ ] Order creation

### Phase 4: User Features (Day 4)
- [ ] Login/Register
- [ ] Profile page
- [ ] Order history
- [ ] Address management

### Phase 5: Polish (Day 5)
- [ ] Loading states
- [ ] Error handling
- [ ] Responsive design
- [ ] Performance optimization

## 🎨 Component Examples

See the starter components already created in `src/components/` and `src/pages/`.

## 📝 Notes

- The design follows a green theme (khat/plant related)
- Bottom navigation is fixed for easy access
- Hero section features a woman in traditional dress
- Products show discount badges (e.g., "20% OFF")
- Categories use leaf/plant icons

## 🤝 Backend Connection

Ensure the backend is running on `http://localhost:5000` before starting the frontend.

Backend location: `C:\Dev\washlink-native\washlink-Endode\bercha backend\`

Start backend:
```bash
cd "C:\Dev\washlink-native\washlink-Endode\bercha backend"
npm run dev
```

---

**Status**: Project structure created, ready for component development
**Next**: Run `npm install` to install dependencies
