const express = require('express');
const {
  getContacts,
  addContact,
  updateContact,
  deleteContact
} = require('../controllers/contactController');
const { protect } = require('../middleware/auth');
const { validateContact } = require('../middleware/validation');

const router = express.Router();

router.use(protect);

router.route('/')
  .get(getContacts)
  .post(validateContact, addContact);

router.route('/:id')
  .put(validateContact, updateContact)
  .delete(deleteContact);

module.exports = router;