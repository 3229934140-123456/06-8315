const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  member: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  schedule: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Schedule',
    required: true
  },
  course: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: true
  },
  status: {
    type: String,
    enum: ['booked', 'cancelled', 'attended', 'absent', 'used_session'],
    default: 'booked'
  },
  bookingTime: {
    type: Date,
    default: Date.now
  },
  cancelTime: Date,
  checkInTime: Date,
  usedPrivateSession: {
    type: Boolean,
    default: false
  },
  sessionPackageId: {
    type: mongoose.Schema.Types.ObjectId
  },
  reminderSent: {
    type: Boolean,
    default: false
  },
  notes: {
    type: String,
    default: ''
  },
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

bookingSchema.index({ member: 1, schedule: 1 }, { unique: true });

module.exports = mongoose.model('Booking', bookingSchema);
