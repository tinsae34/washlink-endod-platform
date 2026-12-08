const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const shopSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  location: {
    address: {
      type: String,
      required: true
    },
    city: {
      type: String,
      required: true
    },
    coordinates: {
      latitude: { type: Number, required: true },
      longitude: { type: Number, required: true }
    }
  },
  phone: {
    type: String,
    required: true
  },
  email: {
    type: String
  },
  isActive: {
    type: Boolean,
    default: true
  },
  // Manager credentials for login
  manager: {
    username: {
      type: String,
      required: true,
      unique: true
    },
    password: {
      type: String,
      required: true
    },
    fullName: {
      type: String,
      required: true
    }
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  // Seller bank account for payouts
  bankAccount: {
    holderName: { type: String },
    bankName: { type: String },
    accountNumber: { type: String }
  },
  // Seller earnings tracking
  totalEarnings: {
    type: Number,
    default: 0
  },
  pendingPayout: {
    type: Number,
    default: 0
  },
  paidOut: {
    type: Number,
    default: 0
  }
}, { timestamps: true });

// Hash password before saving
shopSchema.pre('save', async function (next) {
  if (!this.isModified('manager.password')) return next();

  try {
    const salt = await bcrypt.genSalt(10);
    this.manager.password = await bcrypt.hash(this.manager.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Method to compare password for login
shopSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.manager.password);
};

module.exports = mongoose.model('Shop', shopSchema);
