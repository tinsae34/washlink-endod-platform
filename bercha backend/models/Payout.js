const mongoose = require('mongoose');

const payoutSchema = new mongoose.Schema({
    seller: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Shop',
        required: true
    },
    amount: {
        type: Number,
        required: true
    },
    status: {
        type: String,
        enum: ['pending', 'processing', 'completed', 'failed'],
        default: 'pending'
    },
    processedAt: {
        type: Date
    },
    reference: {
        type: String
    },
    notes: {
        type: String
    },
    processedBy: {
        type: String
    }
}, { timestamps: true });

// Index for faster queries
payoutSchema.index({ seller: 1, status: 1 });
payoutSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Payout', payoutSchema);
