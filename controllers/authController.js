const Admin = require('../models/Admin');
const Client = require('../models/Client');
const generateToken = require('../utils/generateToken');

// @desc    Admin Login
// @route   POST /api/auth/admin/login
// @access  Public
const adminLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validation
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email and password'
      });
    }

    // Find admin by email
    const admin = await Admin.findOne({ email });

    if (!admin) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // Check password
    const isPasswordMatch = await admin.comparePassword(password);

    if (!isPasswordMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // Generate token
    const token = generateToken(admin._id, admin.role);

    // Send response
    res.json({
      success: true,
      message: 'Login successful',
      token,
      admin: {
        id: admin._id,
        username: admin.username,
        email: admin.email,
        role: admin.role
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Client Login
// @route   POST /api/auth/client/login
// @access  Public
const clientLogin = async (req, res) => {
  try {
    const { identifier, password } = req.body;
    // identifier can be either clientId or email

    // Validation
    if (!identifier || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide client ID/email and password'
      });
    }

    // Find client by clientId or email
    const client = await Client.findOne({
      $or: [
        { clientId: identifier },
        { email: identifier }
      ]
    });

    if (!client) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // Check if client is active
    if (client.status === 'Inactive') {
      return res.status(403).json({
        success: false,
        message: 'Your account has been deactivated. Please contact admin.'
      });
    }

    // Check password
    const isPasswordMatch = await client.comparePassword(password);

    if (!isPasswordMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // Generate token
    const token = generateToken(client._id, 'client');

    // Send response
    res.json({
      success: true,
      message: 'Login successful',
      token,
      client: {
        id: client._id,
        clientId: client.clientId,
        name: client.name,
        email: client.email,
        phone: client.phone,
        projectName: client.projectName,
        status: client.status
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

module.exports = {
  adminLogin,
  clientLogin
};