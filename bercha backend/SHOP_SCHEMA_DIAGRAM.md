# Mesaqa Shops - Database Schema Diagram

## Entity Relationship Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                         MENU (Shared)                           │
│─────────────────────────────────────────────────────────────────│
│ _id: ObjectId                                                   │
│ name: String                                                    │
│ description: String                                             │
│ price: Number                                                   │
│ category: ObjectId (ref: Category)                              │
│ image: String                                                   │
│ available: Boolean                                              │
└─────────────────────────────────────────────────────────────────┘
                              ↑
                              │
                              │ (references)
                              │
┌─────────────────────────────────────────────────────────────────┐
│                      SHOPSTOCK (Junction)                       │
│─────────────────────────────────────────────────────────────────│
│ _id: ObjectId                                                   │
│ shop: ObjectId (ref: Shop) ────────────┐                        │
│ menu: ObjectId (ref: Menu) ────────────┼────────────────────┐   │
│ inStock: Boolean                       │                    │   │
│ quantity: Number                       │                    │   │
│ lastUpdated: Date                      │                    │   │
│ updatedBy: String                      │                    │   │
│                                        │                    │   │
│ UNIQUE INDEX: (shop, menu)             │                    │   │
└────────────────────────────────────────┼────────────────────┼───┘
                                         │                    │
                                         ↓                    │
┌─────────────────────────────────────────────────────────────┼───┐
│                         SHOP                                │   │
│─────────────────────────────────────────────────────────────┼───│
│ _id: ObjectId                                               │   │
│ name: String                                                │   │
│ location: {                                                 │   │
│   address: String                                           │   │
│   city: String                                              │   │
│   coordinates: {                                            │   │
│     latitude: Number                                        │   │
│     longitude: Number                                       │   │
│   }                                                         │   │
│ }                                                           │   │
│ phone: String                                               │   │
│ email: String                                               │   │
│ isActive: Boolean                                           │   │
│ manager: {                                                  │   │
│   username: String (UNIQUE)                                 │   │
│   password: String (HASHED)                                 │   │
│   fullName: String                                          │   │
│ }                                                           │   │
│ createdAt: Date                                             │   │
│ updatedAt: Date                                             │   │
└─────────────────────────────────────────────────────────────────┘
```

## Data Flow Diagram

### 1. Shop Manager Updates Stock

```
┌─────────────┐
│   Manager   │
│  (4 Kilo)   │
└──────┬──────┘
       │
       │ 1. Login (username, password)
       ↓
┌─────────────────────────────────────────┐
│  POST /api/shops/login                  │
│  - Verify credentials                   │
│  - Generate JWT token                   │
└──────┬──────────────────────────────────┘
       │
       │ 2. Returns JWT token
       ↓
┌─────────────┐
│   Manager   │
│  (4 Kilo)   │
└──────┬──────┘
       │
       │ 3. Update stock (with token)
       │    PUT /api/shops/stock/{menuId}
       │    { inStock: false, quantity: 0 }
       ↓
┌─────────────────────────────────────────┐
│  ShopStock Collection                   │
│  - Find/Create stock entry              │
│  - Update: inStock, quantity            │
│  - Set: lastUpdated, updatedBy          │
└─────────────────────────────────────────┘
```

### 2. Delivery Person Searches for Available Item

```
┌─────────────┐
│  Delivery   │
│   Person    │
└──────┬──────┘
       │
       │ 1. Search for "Pasta" availability
       │    GET /api/shops/menu/{pasta_id}/available-shops
       ↓
┌─────────────────────────────────────────┐
│  ShopStock.getAvailableShops()          │
│  - Query: menu = pasta_id               │
│  - Filter: inStock = true               │
│  - Filter: quantity > 0                 │
│  - Populate: shop details               │
└──────┬──────────────────────────────────┘
       │
       │ 2. Returns list of shops
       ↓
┌─────────────────────────────────────────┐
│  Results:                               │
│  ✅ 4 Kilo Branch - 25 units            │
│  ❌ Mexico Branch - 0 units             │
│  ✅ Bole Branch - 15 units              │
└─────────────────────────────────────────┘
```

### 3. Location-Based Search

```
┌─────────────┐
│  Customer   │
│  (Mexico)   │
└──────┬──────┘
       │
       │ 1. Search shops in Mexico
       │    GET /api/shops/search/by-location?city=Mexico
       ↓
┌─────────────────────────────────────────┐
│  Shop Collection                        │
│  - Query: location.city = "Mexico"      │
│  - Filter: isActive = true              │
└──────┬──────────────────────────────────┘
       │
       │ 2. Returns shops in Mexico
       ↓
┌─────────────────────────────────────────┐
│  Results:                               │
│  - Mexico Branch                        │
│    Address: 456 Second Ave              │
│    Phone: +251922345678                 │
└─────────────────────────────────────────┘
       │
       │ 3. Check specific item availability
       │    GET /api/shops/search/by-location?city=Mexico&menuId={pasta_id}
       ↓
┌─────────────────────────────────────────┐
│  ShopStock Collection                   │
│  - Join: Shop (city = Mexico)           │
│  - Filter: menu = pasta_id              │
│  - Filter: inStock = true               │
└──────┬──────────────────────────────────┘
       │
       │ 4. Returns stock status
       ↓
┌─────────────────────────────────────────┐
│  Results:                               │
│  ❌ Mexico Branch - Pasta not available │
└─────────────────────────────────────────┘
```

## Key Concepts

### 1. Shared Menu System
- **All shops use the same menu** from the `Menu` collection
- Shops **cannot create or modify** menu items
- Menu items are managed centrally (by admin)

### 2. Location-Based Stock
- Each shop maintains **independent stock status** for each menu item
- Stock is tracked in the `ShopStock` junction table
- **Same menu item** can be:
  - ✅ Available at 4 Kilo (25 units)
  - ❌ Unavailable at Mexico (0 units)
  - ✅ Available at Bole (15 units)

### 3. Manager Authentication
- Each shop has **one manager** with login credentials
- Manager can only update **their own shop's** stock
- JWT token-based authentication
- Passwords are **hashed** using bcryptjs

### 4. Stock Updates
- Managers update stock via authenticated API calls
- Each update records:
  - `inStock`: Boolean availability
  - `quantity`: Number of units available
  - `lastUpdated`: Timestamp of update
  - `updatedBy`: Manager username

## Example Scenarios

### Scenario 1: New Shop Opening

```
1. Admin creates shop:
   POST /api/shops/register
   {
     name: "Piassa Branch",
     location: { city: "Piassa", address: "..." },
     manager: { username: "manager_piassa", ... }
   }

2. Shop is created with NO stock entries

3. Manager logs in and sets initial stock:
   POST /api/shops/stock/bulk-update
   {
     updates: [
       { menuId: "pasta_id", inStock: true, quantity: 50 },
       { menuId: "pizza_id", inStock: true, quantity: 30 },
       ...
     ]
   }

4. Shop is now visible in searches for available items
```

### Scenario 2: Item Runs Out

```
1. 4 Kilo Branch has 5 pasta units left

2. Manager updates stock:
   PUT /api/shops/stock/{pasta_id}
   { inStock: false, quantity: 0 }

3. Delivery searches for pasta:
   GET /api/shops/menu/{pasta_id}/available-shops
   
4. 4 Kilo Branch NO LONGER appears in results

5. Customer orders are redirected to other locations
```

### Scenario 3: Restock

```
1. Mexico Branch receives pasta delivery

2. Manager updates stock:
   PUT /api/shops/stock/{pasta_id}
   { inStock: true, quantity: 40 }

3. Mexico Branch NOW appears in availability searches

4. Delivery persons can now fulfill orders from Mexico
```

## Database Indexes

### ShopStock Collection
```javascript
// Compound unique index
{ shop: 1, menu: 1 } // Ensures one stock entry per shop-menu pair

// Query optimization indexes (recommended)
{ menu: 1, inStock: 1, quantity: 1 } // For getAvailableShops()
{ shop: 1 } // For getShopInventory()
```

### Shop Collection
```javascript
// Unique index
{ 'manager.username': 1 } // Ensures unique manager usernames

// Query optimization indexes (recommended)
{ 'location.city': 1 } // For location-based searches
{ isActive: 1 } // For filtering active shops
```

## Security Considerations

1. **Password Security**
   - Passwords are hashed using bcryptjs (10 salt rounds)
   - Original passwords are never stored or returned

2. **Authentication**
   - JWT tokens expire after 7 days
   - Tokens include shopId and username

3. **Authorization**
   - Managers can only update their own shop's stock
   - Token verification middleware protects stock update endpoints

4. **Data Validation**
   - Required fields enforced at schema level
   - Unique constraints prevent duplicate entries
   - Compound index ensures data integrity
