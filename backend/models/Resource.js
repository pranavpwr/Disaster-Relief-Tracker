const mongoose = require('mongoose');

const resourceSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  type: {
    type: String,
    enum: ['food', 'water', 'shelter', 'medicine', 'equipment', 'other'],
    required: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true,
    trim: true
  },
  quantity: {
    type: Number,
    required: true,
    min: 1
  },
  unit: {
    type: String,
    required: true,
    trim: true
  },
  status: {
    type: String,
    enum: ['available', 'in-use', 'depleted'],
    default: 'available'
  },
  location: {
    type: {
      type: String,
      default: 'Point'
    },
    coordinates: {
      type: [Number],
      required: false
    },
    address: {
      type: String,
      trim: true
    }
  },
  contactInfo: {
    phone: String,
    email: String
  },
  expiryDate: Date,
  notes: String
}, {
  timestamps: true
});

// Index for geospatial queries
resourceSchema.index({ location: '2dsphere' });

module.exports = mongoose.model('Resource', resourceSchema); 