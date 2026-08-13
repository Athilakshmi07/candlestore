const mongoose = require('mongoose');

const activityLogSchema = new mongoose.Schema({
  adminEmail: {
    type: String,
    required: true,
  },
  action: {
    type: String,
    required: true,
    // e.g., 'product_created', 'product_updated', 'product_deleted',
    // 'order_status_changed', 'user_promoted', 'coupon_created',
    // 'bulk_upload', 'product_exported'
  },
  details: {
    type: String,
    default: '',
  },
  targetType: {
    type: String,
    enum: ['product', 'order', 'user', 'coupon', 'system'],
    default: 'system',
  },
  targetId: {
    type: String,
    default: '',
  },
}, {
  timestamps: true,
});

// Auto-expire logs older than 90 days
activityLogSchema.index({ createdAt: 1 }, { expireAfterSeconds: 7776000 });

module.exports = mongoose.model('ActivityLog', activityLogSchema);
