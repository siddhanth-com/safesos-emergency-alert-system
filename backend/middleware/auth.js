const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
  try {
    console.log('🔐 Auth Middleware triggered');
    console.log('Received headers:', req.headers);
    
    let token;

    // Check for token in headers
    if (req.headers.authorization) {
      console.log('Authorization header found:', req.headers.authorization);
      
      if (req.headers.authorization.startsWith('Bearer ')) {
        token = req.headers.authorization.split(' ')[1];
        console.log('Token extracted:', token);
      } else {
        console.log('Authorization header does not start with "Bearer "');
        return res.status(401).json({ 
          success: false, 
          message: 'Token must start with Bearer' 
        });
      }
    }

    if (!token) {
      console.log('❌ No token provided');
      return res.status(401).json({ 
        success: false, 
        message: 'Not authorized to access this route - no token' 
      });
    }

    try {
      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      console.log('✅ Token decoded successfully:', decoded);
      
      // Get user from token
      req.user = await User.findById(decoded.id).select('-password');
      
      if (!req.user) {
        console.log('❌ User not found for token');
        return res.status(401).json({ 
          success: false, 
          message: 'User not found' 
        });
      }
      
      console.log('✅ User authenticated:', req.user._id);
      next();
    } catch (jwtError) {
      console.log('❌ JWT Error:', jwtError.message);
      return res.status(401).json({ 
        success: false, 
        message: 'Not authorized - invalid token' 
      });
    }
  } catch (error) {
    console.error('🔥 Auth middleware error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server authentication error' 
    });
  }
};

module.exports = { protect };