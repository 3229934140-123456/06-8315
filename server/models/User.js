const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  phone: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  password: {
    type: String,
    required: true,
    minlength: 6,
    select: false
  },
  role: {
    type: String,
    enum: ['admin', 'coach', 'member'],
    required: true
  },
  avatar: {
    type: String,
    default: ''
  },
  realName: {
    type: String,
    default: ''
  },
  gender: {
    type: String,
    enum: ['male', 'female', 'other'],
    default: 'other'
  },
  birthday: {
    type: Date
  },
  address: {
    type: String,
    default: ''
  },
  status: {
    type: String,
    enum: ['active', 'inactive', 'suspended'],
    default: 'active'
  },
  memberProfile: {
    membershipType: {
      type: String,
      enum: ['monthly', 'quarterly', 'yearly', 'none'],
      default: 'none'
    },
    membershipStartDate: Date,
    membershipExpiryDate: Date,
    remainingDays: {
      type: Number,
      default: 0
    },
    totalPrivateSessions: {
      type: Number,
      default: 0
    },
    usedPrivateSessions: {
      type: Number,
      default: 0
    },
    remainingPrivateSessions: {
      type: Number,
      default: 0
    },
    sessionPackages: [{
      name: String,
      totalSessions: Number,
      usedSessions: Number,
      purchaseDate: Date,
      expiryDate: Date,
      isActive: Boolean
    }],
    renewalReminderSent: {
      type: Boolean,
      default: false
    },
    sessionReminderSent: {
      type: Boolean,
      default: false
    }
  },
  coachProfile: {
    specialties: [String],
    introduction: String,
    certification: String,
    rating: {
      type: Number,
      default: 5.0
    },
    reviewCount: {
      type: Number,
      default: 0
    },
    priority: {
      type: Number,
      default: 10
    },
    badReviewCount: {
      type: Number,
      default: 0
    }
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

userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

userSchema.methods.getSignedJwtToken = function() {
  return jwt.sign(
    { id: this._id, role: this.role, username: this.username },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRE }
  );
};

module.exports = mongoose.model('User', userSchema);
