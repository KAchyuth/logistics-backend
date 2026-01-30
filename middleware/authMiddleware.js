const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');
const Client = require('../models/Client');

/**
 * Protect routes - Verify JWT token
 * Adds user to req.user
 */
const protect = async (req, res, next) => {
  try {
    let token;

    // Check if token exists in Authorization header
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      // Get token from header
      // Format: "Bearer TOKEN_HERE"
      token = req.headers.authorization.split(' ')[1];
    }

    // Check if token exists
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized, no token provided'
      });
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Get user from token (either admin or client)
    if (decoded.role === 'admin' || decoded.role === 'superadmin') {
      req.user = await Admin.findById(decoded.id).select('-password');
    } else if (decoded.role === 'client') {
      req.user = await Client.findById(decoded.id).select('-password');
    }

    // Check if user exists
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'User not found'
      });
    }

    // Add role to req for easy access
    req.userRole = decoded.role;

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized, token failed',
      error: error.message
    });
  }
};

module.exports = protect;