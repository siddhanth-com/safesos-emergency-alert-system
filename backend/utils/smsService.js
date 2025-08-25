const twilio = require('twilio');

// Initialize Twilio client (but we'll simulate for now)
const client = process.env.TWILIO_ACCOUNT_SID ? twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN) : null;

// SIMULATED SMS Sending - for testing without Twilio number
const simulateSMS = async (to, body) => {
  console.log('📲 [SIMULATED] SMS sent to:', to);
  console.log('💬 Message content:', body);
  console.log('✅ SMS would be sent via Twilio if you had a phone number');
  
  // Simulate success
  return { 
    success: true, 
    sid: 'SM_simulated_' + Date.now(),
    simulated: true // Flag to indicate this is simulated
  };
};

// Real SMS sending (commented out for now)
const sendRealSMS = async (to, body) => {
  try {
    console.log('📤 Attempting to send REAL SMS to:', to);
    const message = await client.messages.create({
      body: body,
      from: process.env.TWILIO_PHONE_NUMBER,
      to: to
    });
    console.log('✅ REAL SMS sent successfully. SID:', message.sid);
    return { success: true, sid: message.sid };
  } catch (error) {
    console.error('❌ Twilio error for', to, ':', error.message);
    return { success: false, error: error.message };
  }
};

// Main send function - uses simulation for now
const sendSMS = async (to, body) => {
  // Use simulation if no Twilio credentials or for testing
  if (!process.env.TWILIO_ACCOUNT_SID || !process.env.TWILIO_PHONE_NUMBER) {
    return await simulateSMS(to, body);
  }
  
  // Otherwise use real Twilio
  return await sendRealSMS(to, body);
};

// Send emergency alert to multiple contacts
const sendEmergencyAlert = async (user, contacts, locationData) => {
  const locationString = locationData.address 
    ? locationData.address 
    : `https://maps.google.com/?q=${locationData.latitude},${locationData.longitude}`;
  
  const message = `${user.username} needs help! Emergency alert triggered. Location: ${locationString}`;
  
  console.log('📝 Message content:', message);
  
  const results = [];
  for (const contact of contacts) {
    console.log('📲 Processing contact:', contact.name, contact.phoneNumber);
    const result = await sendSMS(contact.phoneNumber, message);
    results.push({
      contactId: contact._id,
      phoneNumber: contact.phoneNumber,
      status: result.success ? 'sent' : 'failed',
      messageSid: result.sid,
      simulated: result.simulated || false
    });
  }
  
  return results;
};

module.exports = { sendSMS, sendEmergencyAlert };