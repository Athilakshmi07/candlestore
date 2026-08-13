const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  description: {
    type: String,
    required: true,
  },
  scentProfile: {
    top: { type: String },
    mid: { type: String },
    base: { type: String }
  },
  burnTime: {
    type: Number, // in hours
  },
  mood: {
    type: String, // e.g., Relaxing, Energizing
  },
  price: {
    type: Number,
    required: true,
    min: 0,
  },
  image: {
    type: String,
    required: true,
  },
  category: {
    type: String,
    required: true,
    enum: ['soy', 'beeswax', 'pillar', 'votive', 'taper', 'scented', 'decorative'],
  },
  stock: {
    type: Number,
    default: 99,
    min: 0,
  },
  status: {
    type: String,
    enum: ['available', 'out-of-stock'],
    default: 'available',
  },
  averageRating: {
    type: Number,
    default: 0,
  },
  reviewCount: {
    type: Number,
    default: 0,
  },
  waitlistEmails: [{
    type: String,
    lowercase: true,
  }],
}, {
  timestamps: true,
});

module.exports = mongoose.model('Product', productSchema);
