const mongoose = require('mongoose');

const passApplicationSchema = new mongoose.Schema({
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  selectedRoute: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Route',
    required: true
  },
  applicationDate: {
    type: Date,
    default: Date.now
  },
  expiryDate: {
    type: Date
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending'
  },
  remarks: {
    type: String,
    default: ''
  },
  passNumber: {
    type: String,
    unique: true,
    sparse: true // Allows null/missing values to not collide, since pending/rejected might not have a passNumber
  },
  studentIdProof: {
    type: String,
    required: [true, 'Student ID proof upload is required']
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for remaining validity days
passApplicationSchema.virtual('remainingDays').get(function() {
  if (this.status !== 'approved' || !this.expiryDate) {
    return 0;
  }
  const diffTime = new Date(this.expiryDate) - new Date();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays > 0 ? diffDays : 0;
});

module.exports = mongoose.model('PassApplication', passApplicationSchema);
