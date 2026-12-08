# Stock Update Guide - Out of Stock Feature

## Overview
Shop managers can update stock status including marking items as **OUT OF STOCK** through the mobile app.

## How It Works

### In the Mobile App

#### Marking Item as Out of Stock
1. Open the app and login as shop manager
2. Navigate to **Stock** tab
3. Find the menu item you want to mark as out of stock
4. Tap the **Update** button
5. In the modal:
   - Set **Quantity** to `0` (or any number)
   - Toggle to **Out of Stock**
6. Tap **Update Stock**
7. Item is now marked as out of stock

#### Marking Item as In Stock
1. Find the out-of-stock item
2. Tap **Update** button
3. In the modal:
   - Set **Quantity** to available amount (e.g., `25`)
   - Toggle to **In Stock**
4. Tap **Update Stock**
5. Item is now available again

### Visual Indicators

The app shows different colors based on stock status:
- 🟢 **Green**: In stock (quantity > 10)
- 🟡 **Yellow**: Low stock (quantity 1-9)
- 🔴 **Red**: Out of stock (quantity = 0 or inStock = false)

### Backend API

#### Endpoint
```
PUT /api/shops/stock/:menuId
Authorization: Bearer <token>
```

#### Request Body
```json
{
  "inStock": false,    // true = in stock, false = out of stock
  "quantity": 0        // available quantity
}
```

#### Examples

**Mark as Out of Stock:**
```bash
curl -X PUT https://api.msaqa.com/api/shops/stock/673a1234567890abcdef1234 \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "inStock": false,
    "quantity": 0
  }'
```

**Mark as In Stock with 25 units:**
```bash
curl -X PUT https://api.msaqa.com/api/shops/stock/673a1234567890abcdef1234 \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "inStock": true,
    "quantity": 25
  }'
```

**Update only quantity (keep current inStock status):**
```bash
curl -X PUT https://api.msaqa.com/api/shops/stock/673a1234567890abcdef1234 \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "quantity": 15
  }'
```

#### Response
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
    "inStock": false,
    "quantity": 0,
    "lastUpdated": "2025-11-17T12:44:00.000Z",
    "updatedBy": "manager_4kilo"
  }
}
```

## Use Cases

### Scenario 1: Item Temporarily Unavailable
**Situation**: Kitchen ran out of pasta
**Action**: Mark pasta as out of stock
```json
{ "inStock": false, "quantity": 0 }
```
**Result**: Customers won't see pasta as available at this location

### Scenario 2: Item Back in Stock
**Situation**: Pasta restocked with 30 portions
**Action**: Mark pasta as in stock
```json
{ "inStock": true, "quantity": 30 }
```
**Result**: Pasta is now available for orders

### Scenario 3: Low Stock Warning
**Situation**: Only 5 burgers left
**Action**: Update quantity
```json
{ "inStock": true, "quantity": 5 }
```
**Result**: Shows yellow warning indicator (low stock)

### Scenario 4: End of Day
**Situation**: Closing shop, mark all items out of stock
**Action**: Use bulk update (future feature) or update individually
```json
{ "inStock": false, "quantity": 0 }
```
**Result**: No items available for orders

## Database Schema

### ShopStock Model
```javascript
{
  shop: ObjectId,           // Reference to Shop
  menu: ObjectId,           // Reference to Menu item
  inStock: Boolean,         // true = available, false = unavailable
  quantity: Number,         // Available quantity
  lastUpdated: Date,        // When last updated
  updatedBy: String         // Manager username who updated
}
```

### Key Fields
- **inStock**: Controls availability (true/false)
- **quantity**: Number of units available
- Both fields are independent - you can have quantity > 0 but inStock = false

## Customer Experience

### When Item is Out of Stock
1. Customer opens delivery app
2. Searches for "Pasta"
3. Sees list of shops that have pasta
4. Your shop is **NOT shown** in the list
5. Customer orders from another location

### When Item is In Stock
1. Customer searches for "Pasta"
2. Your shop **appears** in the list
3. Shows quantity available
4. Customer can place order

## Manager Workflow

### Daily Opening
1. Login to app
2. Check all items
3. Mark items as **In Stock** with quantities
4. Update any low stock items

### During Service
1. Monitor stock levels
2. Update quantities as items are used
3. Mark items as **Out of Stock** when depleted
4. Restock and update when supplies arrive

### Daily Closing
1. Review remaining stock
2. Update quantities for next day
3. Optionally mark all as **Out of Stock** until tomorrow

## Tips for Shop Managers

✅ **Update regularly** - Keep stock status current
✅ **Be accurate** - Correct quantities prevent customer disappointment
✅ **Use low stock** - Yellow indicator reminds you to restock
✅ **Mark unavailable** - Better to mark out of stock than cancel orders
✅ **Check daily** - Review stock at opening and closing

## Troubleshooting

### Issue: Can't update stock
**Solution**: 
- Check internet connection
- Verify you're logged in
- Try logging out and back in

### Issue: Updates not saving
**Solution**:
- Ensure quantity is a number
- Check that you tapped "Update Stock"
- Pull down to refresh and verify

### Issue: Item still shows as available
**Solution**:
- Verify inStock is set to false
- Check backend logs
- Contact admin if issue persists

## Future Enhancements

### Planned Features
- **Bulk Update**: Mark multiple items at once
- **Scheduled Updates**: Auto out-of-stock at closing time
- **Low Stock Alerts**: Push notifications when stock is low
- **Stock History**: View past stock changes
- **Reorder Suggestions**: Based on usage patterns
- **Voice Updates**: "Mark pasta as out of stock"

## API Testing

### Using Postman
1. Create new PUT request
2. URL: `https://api.msaqa.com/api/shops/stock/:menuId`
3. Headers:
   - `Authorization: Bearer YOUR_TOKEN`
   - `Content-Type: application/json`
4. Body (raw JSON):
   ```json
   {
     "inStock": false,
     "quantity": 0
   }
   ```
5. Send request
6. Verify response shows updated stock

### Using cURL
```bash
# Get your token first (from login)
TOKEN="your_jwt_token_here"
MENU_ID="menu_item_id_here"

# Mark as out of stock
curl -X PUT "https://api.msaqa.com/api/shops/stock/$MENU_ID" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"inStock": false, "quantity": 0}'
```

## Summary

✅ Backend **already supports** out-of-stock updates
✅ Mobile app has **toggle button** for in-stock/out-of-stock
✅ Visual indicators show **stock status** clearly
✅ API accepts **inStock: false** to mark unavailable
✅ Managers can update **anytime** from mobile app

The out-of-stock feature is **fully functional** and ready to use!
