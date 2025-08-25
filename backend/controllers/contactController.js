const Contact = require('../models/Contact');

// Get all emergency contacts for a user
const getContacts = async (req, res) => {
  try {
    console.log('📞 Fetching contacts for user:', req.user._id);
    
    const contacts = await Contact.find({ userId: req.user._id });
    
    console.log('✅ Contacts found:', contacts.length);
    
    res.status(200).json({
      success: true,
      data: contacts
    });
  } catch (error) {
    console.error('❌ Error fetching contacts:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching contacts: ' + error.message
    });
  }
};

// Add new emergency contact
const addContact = async (req, res) => {
  try {
    const { name, phoneNumber, relationship } = req.body;
    
    console.log('➕ Adding contact:', { name, phoneNumber, relationship });
    
    const contact = await Contact.create({
      userId: req.user._id,
      name,
      phoneNumber,
      relationship: relationship || 'Emergency Contact'
    });
    
    console.log('✅ Contact added successfully:', contact._id);
    
    res.status(201).json({
      success: true,
      data: contact
    });
  } catch (error) {
    console.error('❌ Error adding contact:', error);
    res.status(500).json({
      success: false,
      message: 'Error adding contact: ' + error.message
    });
  }
};
// Update emergency contact
const updateContact = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, phoneNumber, relationship } = req.body;
    
    const contact = await Contact.findOneAndUpdate(
      { _id: id, userId: req.user._id },
      { name, phoneNumber, relationship },
      { new: true, runValidators: true }
    );
    
    if (!contact) {
      return res.status(404).json({
        success: false,
        message: 'Contact not found'
      });
    }
    
    res.status(200).json({
      success: true,
      data: contact
    });
  } catch (error) {
    console.error('Error updating contact:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating contact'
    });
  }
};

// Delete emergency contact
const deleteContact = async (req, res) => {
  try {
    const { id } = req.params;
    
    const contact = await Contact.findOneAndDelete({
      _id: id,
      userId: req.user._id
    });
    
    if (!contact) {
      return res.status(404).json({
        success: false,
        message: 'Contact not found'
      });
    }
    
    res.status(200).json({
      success: true,
      message: 'Contact deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting contact:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting contact'
    });
  }
};

module.exports = {
  getContacts,
  addContact,
  updateContact,
  deleteContact
};