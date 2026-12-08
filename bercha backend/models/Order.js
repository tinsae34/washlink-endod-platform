const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  items: [
    {
      menu: { type: mongoose.Schema.Types.ObjectId, ref: 'Menu', required: true },
      quantity: { type: Number, required: true },
      price: { type: Number, required: true }, // Individual item price at time of order
      seller: { type: mongoose.Schema.Types.ObjectId, ref: 'Shop' }, // Which seller owns this item
      sellerEarning: { type: Number, default: 0 } // Amount seller earns from this item
    }
  ],
  address: { type: String, required: true },

  // Order totals
  totalAmount: { type: Number, required: true },
  currency: { type: String, default: 'ETB' },

  // Payment information - Screenshot based
  payment: {
    tx_ref: { type: String, unique: true, sparse: true }, // Transaction reference
    payment_method: { type: String, default: 'screenshot' }, // 'screenshot', 'mobile', 'card', 'bank'
    payment_status: {
      type: String,
      enum: ['pending', 'uploaded', 'verified', 'paid', 'completed', 'failed', 'cancelled'],
      default: 'pending'
    },
    paid_at: { type: Date },
    // Screenshot payment fields
    screenshot: { type: String }, // Path to uploaded screenshot
    screenshotUploadedAt: { type: Date },
    verifiedBy: { type: String }, // Admin who verified the payment
    verifiedAt: { type: Date },
    rejectionReason: { type: String },
    // Legacy Chapa fields (optional)
    chapa_reference: { type: String },
    payment_url: { type: String },
    chapa_response: { type: mongoose.Schema.Types.Mixed },
  },

  // Order status (separate from payment status) - UPDATED ENUM
  status: {
    type: String,
    enum: [
      'pending',
      'paid',          // Order placed by customer
      'confirmed',        // Kitchen has confirmed the order
      'preparing',        // Food is being prepared
      'ready_for_pickup', // Food is ready, waiting for a driver
      'out_for_delivery', // Driver has picked up the order
      'delivered',        // Order has been successfully delivered
      'cancelled'         // Order was cancelled
    ],
    default: 'pending'
  },

  // Delivery information
  deliveryNotes: { type: String },
  estimatedDeliveryTime: { type: Date },
  deliveredAt: { type: Date },

  // Link order to a specific driver
  assignedDriver: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'delivery',
    default: null,
  },

}, {
  timestamps: true // This option replaces your createdAt/updatedAt fields and pre-save hook
});


// Index for better query performance
orderSchema.index({ user: 1, createdAt: -1 });
orderSchema.index({ 'payment.tx_ref': 1 });
orderSchema.index({ 'payment.payment_status': 1 });
orderSchema.index({ status: 1 });
orderSchema.index({ assignedDriver: 1 }); // NEW INDEX - For finding a driver's orders quickly

module.exports = mongoose.model('Order', orderSchema);