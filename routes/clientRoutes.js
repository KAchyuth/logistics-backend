const express = require('express');
const router = express.Router();
const {
  getProfile,
  getMyDocuments,
  downloadDocument
} = require('../controllers/clientController');

const protect = require('../middleware/authMiddleware');

// All routes require authentication (client only)
router.use(protect);

// Client routes
router.get('/profile', getProfile);
router.get('/documents', getMyDocuments);
router.get('/documents/download/:id', downloadDocument);

module.exports = router;