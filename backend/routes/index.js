const express = require('express');
const router = express.Router();

// Import all route files
const authRoutes = require('./auth');
const alertRoutes = require('./alerts');
const contactRoutes = require('./contacts');

// Use routes
router.use('/auth', authRoutes);
router.use('/alerts', alertRoutes);
router.use('/contacts', contactRoutes);

module.exports = router;