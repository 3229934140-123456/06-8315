const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  member: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  coach: {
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
  rating: {
    type: Number,
    required: true,
    min: 1,
    max: 5
  },
  coachRating: {
    type: Number,
    min: 1,
    max: 5
  },
  courseRating: {
    type: Number,
    min: 1,
    max: 5
  },
  content: {
    type: String,
    default: ''
  },
  tags: [String],
  isBadReview: {
    type: Boolean,
    default: false
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  verifiedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  verifiedAt: Date,
  verificationNotes: String,
  affectsCoachPriority: {
    type: Boolean,
    default: false
  },
  reply: {
    type: String,
    default: ''
  },
  replyAt: Date,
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

reviewSchema.pre('save', function(next) {
  if (this.rating <= 2) {
    this.isBadReview = true;
  }
  next();
});

module.exports = mongoose.model('Review', reviewSchema);
