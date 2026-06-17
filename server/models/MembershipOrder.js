const mongoose = require('mongoose');

const membershipOrderSchema = new mongoose.Schema({
  member: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  orderNo: {
    type: String,
    required: true,
    unique: true
  },
  type: {
    type: String,
    enum: ['membership', 'session_package'],
    required: true
  },
  packageName: {
    type: String,
    required: true
  },
  amount: {
    type: Number,
    required: true,
    min: 0
  },
  duration: {
    type: Number,
    default: 0
  },
  durationUnit: {
    type: String,
    enum: ['day', 'month', 'session'],
    default: 'month'
  },
  sessions: {
    type: Number,
    default: 0
  },
  status: {
    type: String,
    enum: ['pending', 'paid', 'cancelled', 'refunded'],
    default: 'pending'
  },
  paidAt: Date,
  paymentMethod: {
    type: String,
    enum: ['wechat', 'alipay', 'card', 'cash', 'transfer'],
    default: 'wechat'
  },
  paymentNo: String,
  isApplied: {
    type: Boolean,
    default: false
  },
  appliedAt: Date,
  notes: String,
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('MembershipOrder', membershipOrderSchema);
