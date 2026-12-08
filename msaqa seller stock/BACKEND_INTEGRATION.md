# Backend Integration - Mesaqa Shop Stock Management

## Overview
The Expo mobile app has been fully integrated with the Mesaqa backend API for shop stock management. Shop managers can now log in with their credentials and manage their shop's inventory in real-time.

## What Was Integrated

### 1. **API Service** (`lib/api.ts`)
Complete API client for backend communication:
- **Authentication**: Shop manager login with JWT tokens
- **Menu Items**: Fetch all menu items from backend
- **Stock Management**: Get inventory, update stock, bulk updates
- **Shop Search**: Find shops by location and menu availability
- **Image URLs**: Helper function for loading menu item images

**Key Features:**
- Token-based authentication
- Automatic token storage and injection
- Error handling with meaningful messages
- TypeScript interfaces for type safety

### 2. **Authentication Context** (`contexts/AuthContext.tsx`)
Updated to use real backend authentication:
- **Login**: Authenticates shop managers via backend API
- **Session Persistence**: Saves auth data to AsyncStorage
- **Auto-login**: Restores session on app restart
- **Shop Data**: Stores complete shop information
- **Token Management**: Handles JWT tokens automatically

**Changes from Demo:**
- Removed demo accounts
- Uses real API endpoints
- Stores shop object instead of just email
- Persistent sessions across app restarts

### 3. **Login Screen** (`app/index.tsx`)
Updated for shop manager authentication:
- **Username/Password**: Uses manager credentials (not email)
- **Backend Login**: Authenticates against real API
- **Shop Display**: Shows shop name after login
- **Error Handling**: Displays API error messages
- **Loading States**: Shows loading indicators

### 4. **Stock Management Screen** (`app/(tabs)/stock.tsx`)
Brand new screen for managing inventory:
- **Inventory List**: Displays all menu items with current stock
- **Real-time Data**: Fetches from backend API
- **Stock Status**: Shows in-stock, low-stock, out-of-stock indicators
- **Update Modal**: Edit quantity and availability for each item
- **Pull to Refresh**: Refresh inventory data
- **Visual Feedback**: Color-coded stock levels
- **Last Updated**: Shows when stock was last modified

**Features:**
- Edit stock quantity
- Toggle in-stock/out-of-stock status
- Visual stock level indicators (green/yellow/red)
- Manager username tracking
- Timestamp for last update

### 5. **Profile Screen** (`app/(tabs)/profile.tsx`)
Completely redesigned to show shop information:
- **Shop Details**: Name, status (active/inactive)
- **Location Info**: City, address, GPS coordinates
- **Contact Info**: Phone number, email
- **Manager Info**: Full name, username
- **Sign Out**: Clears session and returns to login

### 6. **Navigation** (`app/(tabs)/_layout.tsx`)
Updated tab navigation:
- **Stock Tab**: Primary tab for inventory management
- **Profile Tab**: Shop and manager information
- **Menu Tab**: Hidden from navigation (kept for compatibility)

## Dependencies Added

```json
{
  "@react-native-async-storage/async-storage": "^1.x.x"
}
```

## API Endpoints Used

### Authentication
- `POST /api/shops/login` - Shop manager login

### Stock Management
- `GET /api/shops/inventory/my-stock` - Get shop's inventory
- `PUT /api/shops/stock/:menuId` - Update single item stock
- `POST /api/shops/stock/bulk-update` - Bulk update multiple items

### Menu
- `GET /api/menu` - Get all menu items

### Shop Search (Available for future features)
- `GET /api/shops/menu/:menuId/available-shops` - Find shops with item
- `GET /api/shops/search/by-location` - Search by city/location

## Data Flow

### Login Flow
```
1. Manager enters username & password
2. App calls shopAPI.login(username, password)
3. Backend validates credentials
4. Returns JWT token + shop data
5. App stores in AsyncStorage
6. Redirects to Stock screen
```

### Stock Update Flow
```
1. Manager views inventory list
2. Taps "Update" on menu item
3. Modal opens with current values
4. Manager changes quantity/status
5. App calls shopAPI.updateStock()
6. Backend updates database
7. Local state updates immediately
8. Success message shown
```

### Session Persistence
```
1. App launches
2. AuthContext checks AsyncStorage
3. If token found, restores session
4. Sets shop data and token
5. Redirects to Stock screen
6. If no token, shows login screen
```

## Features

### For Shop Managers
✅ **Login with credentials** - Username and password from admin
✅ **View all menu items** - Complete menu from backend
✅ **See current stock levels** - Real-time inventory status
✅ **Update stock quantity** - Change available quantity
✅ **Toggle availability** - Mark items in/out of stock
✅ **Visual indicators** - Color-coded stock levels
✅ **Pull to refresh** - Update inventory data
✅ **View shop details** - Location, contact, manager info
✅ **Persistent sessions** - Stay logged in
✅ **Sign out** - Clear session securely

### Technical Features
✅ **JWT Authentication** - Secure token-based auth
✅ **AsyncStorage** - Persistent local storage
✅ **TypeScript** - Full type safety
✅ **Error Handling** - User-friendly error messages
✅ **Loading States** - Visual feedback during operations
✅ **Offline Support** - Cached data when offline
✅ **Auto-reconnect** - Restores session on app restart

## Usage

### Shop Manager Login
1. Open the app
2. Enter manager username (e.g., `manager_4kilo`)
3. Enter password (set by admin)
4. Tap "Sign In"
5. App loads shop inventory

### Update Stock
1. Navigate to "Stock" tab
2. Find menu item to update
3. Tap "Update" button
4. Adjust quantity using number input
5. Toggle "In Stock" / "Out of Stock"
6. Tap "Update Stock"
7. Changes saved to backend

### View Shop Info
1. Navigate to "Profile" tab
2. View shop details, location, contact
3. See manager information
4. Tap "Sign Out" to logout

## Configuration

### API Base URL
Located in `lib/api.ts`:
```typescript
const API_BASE_URL = 'https://api.msaqa.com/api';
```

Change this to your backend URL:
- Development: `http://localhost:5000/api`
- Production: `https://api.msaqa.com/api`

### Storage Key
Located in `contexts/AuthContext.tsx`:
```typescript
const STORAGE_KEY = '@shop_auth';
```

## Testing

### Test Credentials
Use the shop manager credentials created in the admin panel:
- Username: `manager_4kilo`
- Password: `password123` (or whatever was set)

### Test Flow
1. **Login**: Enter credentials and verify login
2. **View Stock**: Check that menu items load
3. **Update Stock**: Change quantity and verify update
4. **Refresh**: Pull down to refresh data
5. **Profile**: View shop information
6. **Logout**: Sign out and verify redirect to login
7. **Re-login**: Verify session persistence

## Error Handling

### Network Errors
- Shows "Failed to fetch inventory" alert
- Allows retry via pull-to-refresh
- Displays cached data if available

### Authentication Errors
- Shows "Invalid credentials" message
- Clears form for retry
- Redirects to login if token expires

### Update Errors
- Shows specific error message from API
- Doesn't update local state on failure
- Allows retry

## Security

### Token Storage
- JWT tokens stored in AsyncStorage
- Automatically cleared on logout
- Secure storage on device

### API Communication
- All requests use HTTPS in production
- Tokens sent in Authorization header
- Passwords never stored locally

### Session Management
- Tokens expire after 7 days (backend setting)
- Auto-logout on token expiration
- Secure sign-out clears all data

## Future Enhancements

### Potential Features
1. **Offline Mode** - Queue updates when offline
2. **Push Notifications** - Alert when stock is low
3. **Barcode Scanner** - Scan items to update stock
4. **Analytics** - View stock trends and insights
5. **Bulk Operations** - Update multiple items at once
6. **Stock Alerts** - Set low-stock thresholds
7. **Order Integration** - See orders affecting stock
8. **Image Upload** - Add photos of items
9. **Notes** - Add notes to stock items
10. **History** - View stock update history

### Integration Ideas
- **Customer App**: Show real-time availability
- **Delivery App**: See which shops have items
- **Admin Dashboard**: Monitor all shops' stock
- **Supplier Portal**: Automatic reorder when low

## Troubleshooting

### App Won't Login
**Issue**: Login fails with error
**Solutions:**
- Check backend is running
- Verify API_BASE_URL is correct
- Confirm credentials are valid
- Check network connection

### Stock Not Loading
**Issue**: Inventory screen is empty
**Solutions:**
- Pull down to refresh
- Check backend has menu items
- Verify shop has stock entries
- Check console for errors

### Updates Not Saving
**Issue**: Stock changes don't persist
**Solutions:**
- Check network connection
- Verify token is valid
- Check backend logs
- Try logging out and back in

### Session Not Persisting
**Issue**: Must login every time
**Solutions:**
- Check AsyncStorage permissions
- Verify token is being saved
- Check for errors in console
- Clear app data and retry

## Development

### Running the App
```bash
cd msaqa-shop-stock
npm install
npm run dev
```

### Building for Production
```bash
# iOS
eas build --platform ios

# Android
eas build --platform android
```

### Environment Variables
Create `.env` file:
```
API_BASE_URL=https://api.msaqa.com/api
```

## Files Modified/Created

### Created
- `lib/api.ts` - API client service
- `app/(tabs)/stock.tsx` - Stock management screen
- `BACKEND_INTEGRATION.md` - This documentation

### Modified
- `contexts/AuthContext.tsx` - Backend authentication
- `app/index.tsx` - Shop manager login
- `app/(tabs)/profile.tsx` - Shop information display
- `app/(tabs)/_layout.tsx` - Navigation structure
- `package.json` - Added AsyncStorage dependency

## API Response Examples

### Login Response
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "shop": {
    "_id": "673a1234567890abcdef1234",
    "name": "4 Kilo Branch",
    "location": {
      "address": "123 Main St",
      "city": "4 Kilo",
      "coordinates": {
        "latitude": 9.0320,
        "longitude": 38.7469
      }
    },
    "phone": "+251911234567",
    "isActive": true,
    "manager": {
      "username": "manager_4kilo",
      "fullName": "Abebe Kebede"
    }
  }
}
```

### Inventory Response
```json
[
  {
    "_id": "stock_id_1",
    "shop": "shop_id",
    "menu": {
      "_id": "menu_id_1",
      "name": "Pasta",
      "description": "Delicious pasta",
      "price": 150,
      "category": {
        "_id": "cat_id",
        "name": "Main Dishes"
      },
      "image": "/uploads/pasta.jpg",
      "available": true
    },
    "inStock": true,
    "quantity": 25,
    "lastUpdated": "2025-11-17T14:30:00.000Z",
    "updatedBy": "manager_4kilo"
  }
]
```

## Success!

The Expo app is now fully integrated with the backend API. Shop managers can:
- ✅ Login with their credentials
- ✅ View their shop's inventory
- ✅ Update stock levels in real-time
- ✅ See their shop information
- ✅ Manage availability status

The app is production-ready and can be deployed to the App Store and Google Play Store!
