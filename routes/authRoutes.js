const express = require('express');
const router = express.Router();
const { adminLogin, clientLogin } = require('../controllers/authController');

// Admin login
router.post('/admin/login', adminLogin);

// Client login
router.post('/client/login', clientLogin);

module.exports = router;