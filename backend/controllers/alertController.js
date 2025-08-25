const Alert = require('../models/Alert');
const Contact = require('../models/Contact');
const { sendEmergencyAlert } = require('../utils/smsService');

// Trigger emergency alert
const triggerAlert = async (req, res) => {
  try {
    const { triggeredBy, location } = req.body;
    const userId = req.user._id;
    
    console.log('🚨 Triggering alert for user:', userId);
    
    // Get user's emergency contacts
    const contacts = await Contact.find({ userId });
    console.log('📞 Contacts to alert:', contacts.length);
    
    if (contacts.length === 0) {
      console.log('❌ No contacts found for user');
      return res.status(400).json({
        success: false,
        message: 'No emergency contacts found. Please add emergency contacts first.'
      });
    }
    
    // Create alert record
    const alert = new Alert({
      userId,
      location,
      triggeredBy: triggeredBy || 'button',
      status: 'pending'
    });
    
    console.log('📱 Sending SMS to contacts...');
    
    // Send SMS alerts
    const sendResults = await sendEmergencyAlert(req.user, contacts, location);
    
    // Update alert status based on send results
    const someSent = sendResults.some(result => result.status === 'sent');
    alert.status = someSent ? 'sent' : 'failed';
    
    await alert.save();
    console.log('📊 Alert saved:', alert._id);
    
    res.status(200).json({
      success: true,
      message: someSent ? 'Emergency alert sent successfully' : 'Failed to send emergency alert',
      data: {
        alert,
        recipients: sendResults
      }
    });
  } catch (error) {
    console.error('❌ Alert error:', error);
    res.status(500).json({
      success: false,
      message: 'Error triggering alert'
    });
  }
};

// Get alert history for a user
const getAlertHistory = async (req, res) => {
  try {
    console.log('📜 Fetching alert history for user:', req.user._id);
    
    const alerts = await Alert.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(50);
    
    console.log('✅ Alerts found:', alerts.length);
    
    res.status(200).json({
      success: true,
      data: alerts
    });
  } catch (error) {
    console.error('❌ Error fetching alert history:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching alert history'
    });
  }
};

module.exports = {
  triggerAlert,
  getAlertHistory
};