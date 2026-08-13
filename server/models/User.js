const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
  },
  displayName: {
    type: String,
    required: true,
  },
  photoURL: {
    type: String,
    default: '',
  },
  role: {
    type: String,
    enum: ['user', 'admin'],
    default: 'user',
  },
  wickPoints: {
    type: Number,
    default: 0,
  },
  wishlist: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
  }],
  addresses: [{
    street: String,
    city: String,
    state: String,
    zip: String,
    isDefault: { type: Boolean, default: false }
  }],
  subscription: {
    isActive: { type: Boolean, default: false },
    startDate: { type: Date },
  },
  savedCart: [{
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' }, // can be null for custom/subscription
    quantity: Number,
    price: Number, // snapshot of price
    name: String,
    image: String,
    isCustom: { type: Boolean, default: false },
    isSubscription: { type: Boolean, default: false },
    customDetails: {
      jarSize: String,
      scent: String,
      labelText: String,
    }
  }],
  cartUpdatedAt: {
    type: Date,
  }
}, {
  timestamps: true,
});

module.exports = mongoose.model('User', userSchema);
