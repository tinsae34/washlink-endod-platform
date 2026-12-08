const mongoose = require('mongoose');

const menuSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String },
  price: { type: Number, required: true },
  category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category' },
  image: { type: String },
  available: { type: Boolean, default: true },
  // Seller association - links product to a shop/seller
  seller: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Shop',
    default: null  // null means admin-managed product
  }
});

module.exports = mongoose.model('Menu', menuSchema);