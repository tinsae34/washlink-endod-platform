const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  phone: { type: String, required: true, unique: true },
  name: { type: String },
  // Telegram-specific fields
  telegramId: { type: String, unique: true, sparse: true },
  telegramUsername: { type: String },
  isFromTelegram: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('User', userSchema); 