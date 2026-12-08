const mongoose = require('mongoose');

const shopStockSchema = new mongoose.Schema({
  shop: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Shop', 
    required: true 
  },
  menu: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Menu', 
    required: true 
  },
  // Stock status for this menu item at this shop location
  inStock: { 
    type: Boolean, 
    default: true 
  },
  quantity: { 
    type: Number, 
    default: 0 
  },
  // Last time the stock was updated by the shop manager
  lastUpdated: { 
    type: Date, 
    default: Date.now 
  },
  updatedBy: { 
    type: String // Manager username who updated
  }
}, { timestamps: true });

// Compound index to ensure one stock entry per shop-menu combination
shopStockSchema.index({ shop: 1, menu: 1 }, { unique: true });

// Static method to get available shops for a specific menu item
shopStockSchema.statics.getAvailableShops = async function(menuId) {
  return await this.find({ 
    menu: menuId, 
    inStock: true,
    quantity: { $gt: 0 }
  })
  .populate('shop', 'name location phone')
  .populate('menu', 'name price');
};

// Static method to get all stock for a specific shop
shopStockSchema.statics.getShopInventory = async function(shopId) {
  return await this.find({ shop: shopId })
    .populate('menu', 'name description price category image')
    .sort({ 'menu.name': 1 });
};

// Method to update stock status
shopStockSchema.methods.updateStock = function(inStock, quantity, updatedBy) {
  this.inStock = inStock;
  this.quantity = quantity;
  this.lastUpdated = Date.now();
  this.updatedBy = updatedBy;
  return this.save();
};

module.exports = mongoose.model('ShopStock', shopStockSchema);
