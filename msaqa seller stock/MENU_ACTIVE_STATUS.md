# Menu Active Status Feature

## Overview
The stock management app now fetches ALL menu items from the backend and shows which items are **active in your store** vs. which are **not active**.

## What Changed

### Before
- Only showed items that had stock entries
- New menu items weren't visible
- Couldn't activate new items

### After ✅
- Shows **ALL menu items** from the backend
- Clearly indicates which items are **active in store**
- Can activate any menu item by updating its stock
- Visual indicators show status at a glance

## Visual Indicators

### Active in Store ✓
- **Green checkmark icon** (✓) next to item name
- Badge shows "✓ Active in Store"
- Shows current stock quantity
- Green/yellow/red stock indicators

### Not Active ○
- **Gray circle icon** (○) next to item name
- Badge shows "○ Not Active"
- Shows "Not set up" for stock status
- Can tap "Update" to activate

## How It Works

### Data Flow
1. App fetches **all menu items** from backend
2. App fetches **shop's inventory** (stock entries)
3. Merges data to show which items have stock
4. Displays all items with active status

### Item States

#### 1. Active & In Stock (Green ✓)
```
Item: Pasta
Status: ✓ Active in Store
Stock: 25 in stock
```
- Has stock entry
- inStock = true
- quantity > 0

#### 2. Active & Low Stock (Yellow ✓)
```
Item: Burger
Status: ✓ Active in Store
Stock: 5 in stock (Low)
```
- Has stock entry
- inStock = true
- quantity 1-9

#### 3. Active & Out of Stock (Red ✓)
```
Item: Pizza
Status: ✓ Active in Store
Stock: Out of Stock
```
- Has stock entry
- inStock = false OR quantity = 0

#### 4. Not Active (Gray ○)
```
Item: Salad
Status: ○ Not Active
Stock: Not set up
```
- No stock entry yet
- Never been activated

## Activating Menu Items

### To Activate a New Item:
1. Find item with "○ Not Active" badge
2. Tap **Update** button
3. Set quantity (e.g., 20)
4. Toggle to **In Stock**
5. Tap **Update Stock**
6. ✅ Item is now active in store!

### Example: Activating "Caesar Salad"
```
Before:
○ Not Active
Not set up

After Update (quantity: 15, inStock: true):
✓ Active in Store
15 in stock
```

## Header Information

The header now shows:
```
Stock Management
Your Shop Name - 12 items
5 active in store
```

- **Total items**: All menu items in system
- **Active in store**: Items with stock that are available

## Use Cases

### Scenario 1: New Menu Item Added
**Situation**: Admin adds "Greek Salad" to menu
**What Happens**:
1. Item appears in your stock list
2. Shows "○ Not Active"
3. Shows "Not set up"
**Action**: Tap Update → Set quantity → Activate
**Result**: Item now available for orders

### Scenario 2: Seasonal Item
**Situation**: Winter soup only available in winter
**What Happens**:
1. Item always in list
2. Summer: "○ Not Active"
3. Winter: Activate with stock
**Action**: Update stock when season starts
**Result**: Available only when you want

### Scenario 3: Checking All Items
**Situation**: Want to see what's not active
**What Happens**:
1. Scroll through list
2. Look for "○ Not Active" badges
3. See all inactive items
**Action**: Decide which to activate
**Result**: Complete visibility of menu

## API Integration

### Endpoints Used

#### Get All Menu Items
```
GET /api/menu
```
Returns all menu items in the system

#### Get Shop Inventory
```
GET /api/shops/inventory/my-stock
Authorization: Bearer <token>
```
Returns only items with stock entries for your shop

### Data Merging
```typescript
// Fetch both
const [allMenuItems, shopInventory] = await Promise.all([
  shopAPI.getMenuItems(),
  shopAPI.getMyInventory()
]);

// Create map of stock entries
const stockMap = new Map();
shopInventory.forEach(stock => {
  stockMap.set(stock.menu._id, stock);
});

// Merge: all items + their stock info
const mergedItems = allMenuItems.map(menuItem => ({
  ...menuItem,
  stockInfo: stockMap.get(menuItem._id),
  hasStock: !!stockMap.get(menuItem._id)
}));
```

## Benefits

### For Shop Managers
✅ **See everything** - All menu items in one place
✅ **Know what's active** - Clear visual indicators
✅ **Activate easily** - One tap to activate new items
✅ **Track status** - See active count in header
✅ **No confusion** - Clear difference between active/inactive

### For Business
✅ **Menu consistency** - All shops see same menu
✅ **Flexibility** - Each shop chooses what to offer
✅ **Easy expansion** - New items auto-appear
✅ **Better tracking** - Know which items are popular
✅ **Centralized control** - Admin manages menu

## Technical Details

### TypeScript Interface
```typescript
interface MenuWithStock extends MenuItem {
  stockInfo?: ShopStock;  // Stock entry if exists
  hasStock: boolean;      // true if has stock entry
}
```

### Stock Status Logic
```typescript
const quantity = item.stockInfo?.quantity || 0;
const inStock = item.stockInfo?.inStock ?? false;
const isActiveInStore = item.hasStock && inStock;
```

### Visual Indicators
```typescript
{isActiveInStore ? (
  <CheckCircle size={20} color="#34C759" />  // Green check
) : (
  <XCircle size={20} color="#999" />         // Gray X
)}
```

## Testing

### Test Scenarios

#### 1. View All Items
1. Login to app
2. Go to Stock tab
3. ✅ Should see ALL menu items
4. ✅ Some with ✓, some with ○

#### 2. Activate New Item
1. Find item with "○ Not Active"
2. Tap Update
3. Set quantity: 10
4. Toggle: In Stock
5. Save
6. ✅ Should now show "✓ Active in Store"

#### 3. Deactivate Item
1. Find active item
2. Tap Update
3. Toggle: Out of Stock
4. Save
5. ✅ Still shows ✓ but "Out of Stock"

#### 4. Check Header Count
1. Note "X active in store"
2. Activate one item
3. Pull to refresh
4. ✅ Count should increase by 1

## Troubleshooting

### Issue: Not all items showing
**Solution**: 
- Pull down to refresh
- Check backend has menu items
- Verify API connection

### Issue: Active count wrong
**Solution**:
- Pull to refresh
- Check stock entries in backend
- Verify inStock status

### Issue: Can't activate item
**Solution**:
- Check internet connection
- Verify you're logged in
- Try logging out and back in

## Future Enhancements

### Planned Features
- **Filter by status**: Show only active or inactive
- **Search**: Find items by name
- **Categories**: Group by category
- **Bulk activate**: Activate multiple items at once
- **Templates**: Save common stock levels
- **Quick actions**: Swipe to activate/deactivate

## Comparison

### Old Behavior
```
Stock List:
- Pasta (25)
- Burger (10)
- Pizza (0)

Missing: Salad, Soup, Desserts (not visible)
```

### New Behavior ✅
```
Stock List:
✓ Pasta (25 in stock)
✓ Burger (10 in stock)
✓ Pizza (Out of Stock)
○ Salad (Not set up)
○ Soup (Not set up)
○ Ice Cream (Not set up)

All items visible!
```

## Summary

✅ **Fetches all menu items** from backend
✅ **Shows active status** with visual indicators
✅ **Displays active count** in header
✅ **Easy activation** of new items
✅ **Complete visibility** of entire menu
✅ **Better management** of store inventory

The app now provides complete visibility into your menu and makes it easy to manage which items are active in your store!
