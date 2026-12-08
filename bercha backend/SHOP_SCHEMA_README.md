# Mesaqa Shops Schema Documentation

## Overview
This schema enables multiple shops to share a common menu system while managing their own location-specific inventory. Each shop has a manager who can log in and update stock availability for menu items at their location.

## Database Models

### 1. Shop Model (`models/Shop.js`)

Represents a physical shop location with manager authentication.

**Schema Fields:**
- `name` (String, required): Shop name
- `location` (Object, required):
  - `address` (String, required): Street address
  - `city` (String, required): City name
  - `coordinates` (Object, optional):
    - `latitude` (Number)
    - `longitude` (Number)
- `phone` (String, required): Contact phone
- `email` (String, optional): Contact email
- `isActive` (Boolean, default: true): Shop operational status
- `manager` (Object, required):
  - `username` (String, required, unique): Login username
  - `password` (String, required): Hashed password
  - `fullName` (String, required): Manager's full name
- `createdAt` (Date): Creation timestamp
- `timestamps`: Auto-generated createdAt and updatedAt

**Features:**
- Password hashing using bcryptjs (automatic on save)
- `comparePassword()` method for authentication
- Unique username constraint

---

### 2. ShopStock Model (`models/ShopStock.js`)

Links shops to menu items with location-specific stock status.

**Schema Fields:**
- `shop` (ObjectId, ref: 'Shop', required): Reference to Shop
- `menu` (ObjectId, ref: 'Menu', required): Reference to Menu item
- `inStock` (Boolean, default: true): Availability status
- `quantity` (Number, default: 0): Available quantity
- `lastUpdated` (Date): Last stock update timestamp
- `updatedBy` (String): Username of manager who updated
- `timestamps`: Auto-generated createdAt and updatedAt

**Indexes:**
- Compound unique index on `(shop, menu)` - ensures one stock entry per shop-menu combination

**Static Methods:**
- `getAvailableShops(menuId)`: Returns all shops with a specific menu item in stock
- `getShopInventory(shopId)`: Returns all stock entries for a specific shop

**Instance Methods:**
- `updateStock(inStock, quantity, updatedBy)`: Updates stock status and metadata

---

## API Endpoints

Base URL: `/api/shops`

### Authentication Endpoints

#### 1. Shop Manager Login
```
POST /api/shops/login
```

**Request Body:**
```json
{
  "username": "manager_username",
  "password": "manager_password"
}
```

**Response (200 OK):**
```json
{
  "token": "jwt_token_here",
  "shop": {
    "id": "shop_id",
    "name": "Shop Name",
    "location": {
      "address": "123 Main St",
      "city": "4 Kilo"
    },
    "manager": {
      "username": "manager_username",
      "fullName": "Manager Full Name"
    }
  }
}
```

**Error Responses:**
- `400`: Missing username or password
- `401`: Invalid credentials
- `403`: Shop is inactive

---

### Shop Management Endpoints (Admin)

#### 2. Register New Shop
```
POST /api/shops/register
```

**Request Body:**
```json
{
  "name": "4 Kilo Branch",
  "location": {
    "address": "123 Main Street",
    "city": "4 Kilo",
    "coordinates": {
      "latitude": 9.0320,
      "longitude": 38.7469
    }
  },
  "phone": "+251911234567",
  "email": "4kilo@mesaqa.com",
  "manager": {
    "username": "manager_4kilo",
    "password": "secure_password",
    "fullName": "Abebe Kebede"
  }
}
```

**Response (201 Created):**
```json
{
  "message": "Shop created successfully",
  "shop": {
    "id": "shop_id",
    "name": "4 Kilo Branch",
    "location": { ... },
    "manager": {
      "username": "manager_4kilo",
      "fullName": "Abebe Kebede"
    }
  }
}
```

#### 3. Get All Shops
```
GET /api/shops
```

**Response (200 OK):**
```json
[
  {
    "_id": "shop_id",
    "name": "4 Kilo Branch",
    "location": { ... },
    "phone": "+251911234567",
    "isActive": true,
    "manager": {
      "username": "manager_4kilo",
      "fullName": "Abebe Kebede"
    }
  }
]
```

#### 4. Get Shop by ID
```
GET /api/shops/:id
```

**Response (200 OK):** Single shop object (same structure as above)

---

### Stock Management Endpoints (Requires Authentication)

**Authentication:** Include JWT token in header:
```
Authorization: Bearer <token>
```

#### 5. Get My Shop's Inventory
```
GET /api/shops/inventory/my-stock
```

**Response (200 OK):**
```json
[
  {
    "_id": "stock_id",
    "shop": "shop_id",
    "menu": {
      "_id": "menu_id",
      "name": "Pasta",
      "description": "Delicious pasta",
      "price": 150,
      "category": "category_id",
      "image": "pasta.jpg"
    },
    "inStock": true,
    "quantity": 25,
    "lastUpdated": "2025-11-17T10:00:00.000Z",
    "updatedBy": "manager_4kilo"
  }
]
```

#### 6. Update Stock for Single Menu Item
```
PUT /api/shops/stock/:menuId
```

**Request Body:**
```json
{
  "inStock": true,
  "quantity": 30
}
```

**Response (200 OK):**
```json
{
  "message": "Stock updated successfully",
  "stock": {
    "_id": "stock_id",
    "shop": "shop_id",
    "menu": {
      "_id": "menu_id",
      "name": "Pasta",
      "price": 150
    },
    "inStock": true,
    "quantity": 30,
    "lastUpdated": "2025-11-17T10:30:00.000Z",
    "updatedBy": "manager_4kilo"
  }
}
```

#### 7. Bulk Update Stock
```
POST /api/shops/stock/bulk-update
```

**Request Body:**
```json
{
  "updates": [
    {
      "menuId": "menu_id_1",
      "inStock": true,
      "quantity": 20
    },
    {
      "menuId": "menu_id_2",
      "inStock": false,
      "quantity": 0
    }
  ]
}
```

**Response (200 OK):**
```json
{
  "message": "Bulk stock update completed",
  "updated": 2
}
```

---

### Public/Delivery Endpoints

#### 8. Get Shops with Specific Menu Item in Stock
```
GET /api/shops/menu/:menuId/available-shops
```

**Example:** Find which shops have pasta in stock
```
GET /api/shops/menu/673a1234567890abcdef1234/available-shops
```

**Response (200 OK):**
```json
[
  {
    "_id": "stock_id",
    "shop": {
      "_id": "shop_id",
      "name": "4 Kilo Branch",
      "location": {
        "address": "123 Main St",
        "city": "4 Kilo"
      },
      "phone": "+251911234567"
    },
    "menu": {
      "_id": "menu_id",
      "name": "Pasta",
      "price": 150
    },
    "inStock": true,
    "quantity": 25,
    "lastUpdated": "2025-11-17T10:00:00.000Z"
  },
  {
    "_id": "stock_id_2",
    "shop": {
      "_id": "shop_id_2",
      "name": "Mexico Branch",
      "location": {
        "address": "456 Second Ave",
        "city": "Mexico"
      },
      "phone": "+251922345678"
    },
    "menu": {
      "_id": "menu_id",
      "name": "Pasta",
      "price": 150
    },
    "inStock": false,
    "quantity": 0,
    "lastUpdated": "2025-11-17T09:00:00.000Z"
  }
]
```

#### 9. Search Shops by Location
```
GET /api/shops/search/by-location?city=4%20Kilo
GET /api/shops/search/by-location?city=Mexico&menuId=673a1234567890abcdef1234
```

**Query Parameters:**
- `city` (optional): Filter by city name (case-insensitive)
- `menuId` (optional): Filter shops that have this menu item in stock

**Response (200 OK):** Array of shops or stock entries (if menuId provided)

---

## Use Case Examples

### Example 1: Shop Manager Updates Stock
1. Manager logs in: `POST /api/shops/login`
2. Receives JWT token
3. Updates pasta stock: `PUT /api/shops/stock/{pasta_menu_id}`
   ```json
   { "inStock": false, "quantity": 0 }
   ```

### Example 2: Delivery Person Searches for Pasta
1. Delivery person queries: `GET /api/shops/menu/{pasta_menu_id}/available-shops`
2. System returns:
   - 4 Kilo Branch: **Has pasta** (25 units)
   - Mexico Branch: **No pasta** (0 units)
3. Delivery person goes to 4 Kilo Branch

### Example 3: Customer Searches by Location
1. Customer in Mexico area: `GET /api/shops/search/by-location?city=Mexico`
2. Gets all active shops in Mexico
3. Can check specific menu availability: `?city=Mexico&menuId={pasta_id}`

---

## Database Relationships

```
Menu (Shared)
  ↓
ShopStock (Junction Table)
  ↓
Shop (Location-specific)
  ↓
Manager (Authentication)
```

**Key Points:**
- All shops use the **same Menu** collection (no shop-specific menus)
- Each shop manages **stock status** via ShopStock
- Stock is **location-specific** (4 Kilo can have pasta, Mexico doesn't)
- Each shop has **one manager** with login credentials

---

## Security Features

1. **Password Hashing**: Passwords are hashed using bcryptjs before storage
2. **JWT Authentication**: Token-based authentication for shop managers
3. **Authorization**: Only authenticated managers can update their shop's stock
4. **Password Never Returned**: API responses exclude password field

---

## Environment Variables Required

Add to `.env` file:
```
JWT_SECRET=your_secure_secret_key_here
MONGO_URI=mongodb://localhost:27017/mesaqa
```

---

## Testing the API

### 1. Create a Shop
```bash
curl -X POST http://localhost:5000/api/shops/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "4 Kilo Branch",
    "location": {
      "address": "123 Main St",
      "city": "4 Kilo"
    },
    "phone": "+251911234567",
    "manager": {
      "username": "manager_4kilo",
      "password": "password123",
      "fullName": "Abebe Kebede"
    }
  }'
```

### 2. Manager Login
```bash
curl -X POST http://localhost:5000/api/shops/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "manager_4kilo",
    "password": "password123"
  }'
```

### 3. Update Stock (use token from login)
```bash
curl -X PUT http://localhost:5000/api/shops/stock/{menu_id} \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer {your_token}" \
  -d '{
    "inStock": true,
    "quantity": 25
  }'
```

---

## Notes

- Shops **cannot upload their own menus** - they use the shared menu system
- Each shop **must update stock status** for menu items they want to sell
- Stock updates are **tracked** with timestamp and manager username
- Delivery persons can **search by location** to find available items
- System supports **real-time inventory** across multiple locations
