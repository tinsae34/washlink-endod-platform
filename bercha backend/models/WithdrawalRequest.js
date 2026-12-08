const mongoose = require('mongoose');

const withdrawalRequestSchema = new mongoose.Schema({
  userType: {
    type: String,
    enum: ['sales', 'driver'],
    default: 'sales'
  },
  salesUser: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'SalesUser'
  },
  driver: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'delivery'
  },
  amount: { type: Number, required: true },
  reason: { type: String },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected', 'paid'],
    default: 'pending'
  },
  approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' },
  approvedAt: { type: Date },
  paidAt: { type: Date },
  paymentFile: { type: String }, // path to uploaded payment proof file
  rejectionReason: { type: String },
  reference: { type: String }, // payment reference number
}, { timestamps: true });

withdrawalRequestSchema.index({ salesUser: 1, status: 1 });
withdrawalRequestSchema.index({ createdAt: -1 });

module.exports = mongoose.model('WithdrawalRequest', withdrawalRequestSchema);
