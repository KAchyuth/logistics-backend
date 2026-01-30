const express = require('express');
const router = express.Router();
const {
  getAllClients,
  getClientById,
  createClient,
  updateClient,
  toggleClientStatus,
  resetClientPassword,
  deleteClient,
  getDashboardStats
} = require('../controllers/adminController');

const protect = require('../middleware/authMiddleware');
const adminOnly = require('../middleware/adminMiddleware');

// All routes require authentication and admin role
router.use(protect);
router.use(adminOnly);

// Dashboard stats
router.get('/stats', getDashboardStats);

// Client management routes
router.get('/clients', getAllClients);
router.post('/clients', createClient);
router.get('/clients/:id', getClientById);
router.put('/clients/:id', updateClient);
router.put('/clients/:id/toggle-status', toggleClientStatus);
router.put('/clients/:id/reset-password', resetClientPassword);
router.delete('/clients/:id', deleteClient);

module.exports = router;