const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const deliveryDriverSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Driver name is required.'],
  },
  phone: {
    type: String,
    required: [true, 'Phone number is required.'],
    unique: true,
    // Accepts local or international formats, e.g., 0912345678 or +251912345678
    match: [/^\+?\d{7,15}$/, 'Please fill a valid phone number'],
  },
  password: {
    type: String,
    required: [true, 'Password is required.'],
    minlength: 6,
  },
  status: {
    type: String,
    enum: ['available', 'on-delivery', 'offline'],
    default: 'offline',
  },
  location: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point',
    },
    coordinates: {
      type: [Number], // [longitude, latitude] format
      default: [0, 0],
    },
  },
  lastSeen: {
    type: Date,
  },
  assignedOrders: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Order',
  }],
  walletBalance: {
    type: Number,
    default: 0
  },
  lifetimeEarnings: {
    type: Number,
    default: 0
  },
  completedDeliveries: {
    type: Number,
    default: 0
  }
}, { 
  timestamps: true // Automatically adds createdAt and updatedAt
});

// Add a 2dsphere index for efficient location-based queries
deliveryDriverSchema.index({ location: '2dsphere' });

// Mongoose Middleware to hash password before saving
deliveryDriverSchema.pre('save', async function(next) {
  if (!this.isModified('password')) {
    return next();
  }
  
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Method to compare entered password with the hashed password
deliveryDriverSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('delivery', deliveryDriverSchema);