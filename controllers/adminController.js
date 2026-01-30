const Client = require('../models/Client');
const generateClientId = require('../utils/generateClientId');
const crypto = require('crypto');

// @desc    Get all clients
// @route   GET /api/admin/clients
// @access  Private (Admin)
const getAllClients = async (req, res) => {
  try {
    const clients = await Client.find({})
      .select('-password')
      .populate('createdBy', 'username email')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: clients.length,
      data: clients
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching clients',
      error: error.message
    });
  }
};

// @desc    Get single client by ID
// @route   GET /api/admin/clients/:id
// @access  Private (Admin)
const getClientById = async (req, res) => {
  try {
    const client = await Client.findById(req.params.id)
      .select('-password')
      .populate('createdBy', 'username email');

    if (!client) {
      return res.status(404).json({
        success: false,
        message: 'Client not found'
      });
    }

    res.json({
      success: true,
      data: client
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching client',
      error: error.message
    });
  }
};

// @desc    Create new client
// @route   POST /api/admin/clients
// @access  Private (Admin)
const createClient = async (req, res) => {
  try {
    const { name, email, phone, projectName } = req.body;

    // Validation
    if (!name || !email || !phone || !projectName) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields'
      });
    }

    // Check if client already exists
    const existingClient = await Client.findOne({ email });

    if (existingClient) {
      return res.status(400).json({
        success: false,
        message: 'Client with this email already exists'
      });
    }

    // Generate unique client ID
    const clientId = await generateClientId();

    // Generate temporary password (8 characters)
    const tempPassword = crypto.randomBytes(4).toString('hex');

    // Create client
    const client = await Client.create({
      clientId,
      name,
      email,
      phone,
      password: tempPassword,
      projectName,
      createdBy: req.user._id
    });

    // Return response with password (only time password is visible!)
    res.status(201).json({
      success: true,
      message: 'Client created successfully. Share credentials with client.',
      data: {
        client: {
          id: client._id,
          clientId: client.clientId,
          name: client.name,
          email: client.email,
          phone: client.phone,
          projectName: client.projectName,
          status: client.status
        },
        credentials: {
          clientId: client.clientId,
          password: tempPassword  // Show only on creation
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error creating client',
      error: error.message
    });
  }
};

// @desc    Update client
// @route   PUT /api/admin/clients/:id
// @access  Private (Admin)
const updateClient = async (req, res) => {
  try {
    const { name, email, phone, projectName } = req.body;

    // Find client
    const client = await Client.findById(req.params.id);

    if (!client) {
      return res.status(404).json({
        success: false,
        message: 'Client not found'
      });
    }

    // Update fields
    if (name) client.name = name;
    if (email) client.email = email;
    if (phone) client.phone = phone;
    if (projectName) client.projectName = projectName;

    await client.save();

    res.json({
      success: true,
      message: 'Client updated successfully',
      data: {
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
      message: 'Error updating client',
      error: error.message
    });
  }
};

// @desc    Toggle client status (Activate/Deactivate)
// @route   PUT /api/admin/clients/:id/toggle-status
// @access  Private (Admin)
const toggleClientStatus = async (req, res) => {
  try {
    const client = await Client.findById(req.params.id);

    if (!client) {
      return res.status(404).json({
        success: false,
        message: 'Client not found'
      });
    }

    // Toggle status
    client.status = client.status === 'Active' ? 'Inactive' : 'Active';
    await client.save();

    res.json({
      success: true,
      message: `Client ${client.status === 'Active' ? 'activated' : 'deactivated'} successfully`,
      data: {
        id: client._id,
        clientId: client.clientId,
        name: client.name,
        status: client.status
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error toggling client status',
      error: error.message
    });
  }
};

// @desc    Reset client password
// @route   PUT /api/admin/clients/:id/reset-password
// @access  Private (Admin)
const resetClientPassword = async (req, res) => {
  try {
    const client = await Client.findById(req.params.id);

    if (!client) {
      return res.status(404).json({
        success: false,
        message: 'Client not found'
      });
    }

    // Generate new temporary password
    const newPassword = crypto.randomBytes(4).toString('hex');

    // Update password
    client.password = newPassword;
    await client.save();

    res.json({
      success: true,
      message: 'Password reset successfully. Share new password with client.',
      data: {
        clientId: client.clientId,
        name: client.name,
        email: client.email,
        newPassword: newPassword  // Show only on reset
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error resetting password',
      error: error.message
    });
  }
};

// @desc    Delete client
// @route   DELETE /api/admin/clients/:id
// @access  Private (Admin)
const deleteClient = async (req, res) => {
  try {
    const client = await Client.findById(req.params.id);

    if (!client) {
      return res.status(404).json({
        success: false,
        message: 'Client not found'
      });
    }

    await client.deleteOne();

    res.json({
      success: true,
      message: 'Client deleted successfully',
      data: {
        clientId: client.clientId,
        name: client.name
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error deleting client',
      error: error.message
    });
  }
};

// @desc    Get dashboard statistics
// @route   GET /api/admin/stats
// @access  Private (Admin)
const getDashboardStats = async (req, res) => {
  try {
    const Event = require('../models/Event');
    const Document = require('../models/Document');

    // Get total clients
    const totalClients = await Client.countDocuments();

    // Get active clients
    const activeClients = await Client.countDocuments({ status: 'Active' });

    // Get inactive clients
    const inactiveClients = await Client.countDocuments({ status: 'Inactive' });

    // Get total documents
    const totalDocuments = await Document.countDocuments();

    // Get upcoming events (status = 'Upcoming' or 'Ongoing')
    const upcomingEvents = await Event.countDocuments({
      status: { $in: ['Upcoming', 'Ongoing'] }
    });

    // Get recent clients (last 5)
    const recentClients = await Client.find()
      .select('clientId name email status createdAt')
      .sort({ createdAt: -1 })
      .limit(5);

    res.json({
      success: true,
      data: {
        clients: {
          total: totalClients,
          active: activeClients,
          inactive: inactiveClients
        },
        documents: {
          total: totalDocuments
        },
        events: {
          upcoming: upcomingEvents
        },
        recentClients
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching dashboard stats',
      error: error.message
    });
  }
};

module.exports = {
  getAllClients,
  getClientById,
  createClient,
  updateClient,
  toggleClientStatus,
  resetClientPassword,
  deleteClient,
  getDashboardStats
};