const mongoose = require('mongoose');

const contactSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  name: {
    type: String,
    required: true
  },
  phoneNumber: {
    type: String,
    required: true
  },
  relationship: {
    type: String,
    default: 'Emergency Contact'
  }
}, { timestamps: true });

// Make sure this line is exactly like this:
module.exports = mongoose.model('Contact', contactSchema);