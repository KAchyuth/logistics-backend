const express = require('express');
const router = express.Router();
const { getPublicEvents } = require('../controllers/eventController');

// Public routes (no authentication required)
router.get('/events', getPublicEvents);

module.exports = router;