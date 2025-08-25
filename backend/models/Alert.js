const mongoose = require('mongoose');

const alertSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  message: {
    type: String,
    default: '🚨 EMERGENCY ALERT! I need help! My current location is:'
  },
  location: {
    latitude: {
      type: Number,
      required: true
    },
    longitude: {
      type: Number,
      required: true
    },
    address: {
      type: String,
      default: ''
    }
  },
  status: {
    type: String,
    enum: ['pending', 'sent', 'failed'],
    default: 'pending'
  },
  recipients: [{
    contactId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Contact'
    },
    phoneNumber: {
      type: String,
      required: true
    },
    status: {
      type: String,
      enum: ['pending', 'sent', 'failed'],
      default: 'pending'
    },
    messageSid: {
      type: String,
      default: ''
    }
  }],
  triggeredBy: {
    type: String,
    enum: ['shake', 'button', 'automatic'],
    required: true
  }
}, { 
  timestamps: true 
});

// Create the model
const Alert = mongoose.model('Alert', alertSchema);

// Export the model
module.exports = Alert;