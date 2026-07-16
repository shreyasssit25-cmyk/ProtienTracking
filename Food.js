const mongoose = require('mongoose');

const foodSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  date: {
    type: Date,
    required: true,
    default: Date.now
  },
  breakfast: {
    type: String,
    default: ''
  },
  lunch: {
    type: String,
    default: ''
  },
  dinner: {
    type: String,
    default: ''
  },
  snacks: {
    type: String,
    default: ''
  },
  proteinConsumed: {
    type: Number,
    default: 0,
    min: 0
  }
}, {
  timestamps: true
});

// Index for efficient queries
foodSchema.index({ userId: 1, date: 1 });

module.exports = mongoose.model('Food', foodSchema);



