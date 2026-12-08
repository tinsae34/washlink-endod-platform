const mongoose = require('mongoose');
const adSchema = new mongoose.Schema({
  title: { type: String, required: true },
    description: { type: String },
  images: [{ type: String, required: true }],
  active: { type: Boolean, default: true },
}, { timestamps: true });

const Ad = mongoose.models.Ad || mongoose.model("Ad", adSchema)

module.exports = Ad