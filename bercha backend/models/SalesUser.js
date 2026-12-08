const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const salesUserSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  fullName: { type: String, required: true },
  phone: { type: String, required: true },
  email: { type: String },
  isActive: { type: Boolean, default: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' },
  // auto-calculated stats
  registrationCount: { type: Number, default: 0 },
  approvedCount: { type: Number, default: 0 },
  totalEarnings: { type: Number, default: 0 },
  pendingWithdrawal: { type: Number, default: 0 },
  paidOut: { type: Number, default: 0 },
  // commission rate per approved seller (ETB)
  commissionPerSeller: { type: Number, default: 100 },
}, { timestamps: true });

salesUserSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

salesUserSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

salesUserSchema.index({ username: 1 });

module.exports = mongoose.model('SalesUser', salesUserSchema);
