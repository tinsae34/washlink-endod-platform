const mongoose = require('mongoose');

const sellerRegistrationSchema = new mongoose.Schema({
  salesUser: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'SalesUser',
    required: true
  },
  shopName: { type: String, required: true },
  managerName: { type: String, required: true },
  phone: { type: String, required: true },
  email: { type: String },
  location: {
    city: { type: String, required: true },
    address: { type: String, required: true }
  },
  notes: { type: String },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending'
  },
  approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' },
  approvedAt: { type: Date },
  rejectionReason: { type: String },
  // once approved, link to created shop
  shopId: { type: mongoose.Schema.Types.ObjectId, ref: 'Shop' },
}, { timestamps: true });

sellerRegistrationSchema.index({ salesUser: 1, status: 1 });
sellerRegistrationSchema.index({ createdAt: -1 });

module.exports = mongoose.model('SellerRegistration', sellerRegistrationSchema);
