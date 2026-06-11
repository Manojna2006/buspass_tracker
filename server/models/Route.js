const mongoose = require('mongoose');

const routeSchema = new mongoose.Schema({
  routeNumber: {
    type: String,
    required: [true, 'Route number is required'],
    unique: true,
    trim: true
  },
  source: {
    type: String,
    required: [true, 'Source location is required'],
    trim: true
  },
  destination: {
    type: String,
    required: [true, 'Destination location is required'],
    trim: true
  },
  stops: {
    type: [String],
    default: []
  },
  departureTime: {
    type: String,
    required: [true, 'Departure time is required'],
    trim: true
  },
  arrivalTime: {
    type: String,
    required: [true, 'Arrival time is required'],
    trim: true
  },
  fare: {
    type: Number,
    required: [true, 'Fare is required']
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Route', routeSchema);
