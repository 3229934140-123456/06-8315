const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  type: {
    type: String,
    enum: ['yoga', 'spinning', 'personal', 'group', 'dance', 'fitness', 'other'],
    required: true
  },
  description: {
    type: String,
    default: ''
  },
  duration: {
    type: Number,
    required: true,
    min: 15
  },
  difficulty: {
    type: String,
    enum: ['beginner', 'intermediate', 'advanced', 'all'],
    default: 'all'
  },
  capacity: {
    type: Number,
    required: true,
    min: 1
  },
  minCapacity: {
    type: Number,
    default: 1
  },
  location: {
    type: String,
    default: ''
  },
  equipment: [String],
  image: {
    type: String,
    default: ''
  },
  color: {
    type: String,
    default: '#1890ff'
  },
  isPrivate: {
    type: Boolean,
    default: false
  },
  isActive: {
    type: Boolean,
    default: true
  },
  avgAttendanceRate: {
    type: Number,
    default: 0
  },
  totalSessions: {
    type: Number,
    default: 0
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

module.exports = mongoose.model('Course', courseSchema);
