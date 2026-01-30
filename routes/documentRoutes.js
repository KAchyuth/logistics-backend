const express = require('express');
const router = express.Router();
const {
  uploadDocument,
  getClientDocuments,
  deleteDocument
} = require('../controllers/documentController');

const protect = require('../middleware/authMiddleware');
const adminOnly = require('../middleware/adminMiddleware');
const upload = require('../config/multer');

// All routes require authentication and admin role
router.use(protect);
router.use(adminOnly);

// Document routes
router.post('/upload', upload.single('document'), uploadDocument);
router.get('/client/:clientId', getClientDocuments);
router.delete('/:id', deleteDocument);

module.exports = router;