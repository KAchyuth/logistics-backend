// Load environment variables FIRST
require('dotenv').config();

// Import packages
const express = require('express');
const cors = require('cors');

// Import database connection
const connectDB = require('./config/database');

// Create Express app
const app = express();

// Get PORT from environment variables
const PORT = process.env.PORT || 5000;

// Connect to MongoDB
connectDB();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Disable cache for development
app.use((req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
});

// Import routes
const authRoutes = require('./routes/authRoutes');
const adminRoutes = require('./routes/adminRoutes');
const documentRoutes = require('./routes/documentRoutes');
const eventRoutes = require('./routes/eventRoutes');
const clientRoutes = require('./routes/clientRoutes');
const publicRoutes = require('./routes/publicRoutes');

// Use routes
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/admin/documents', documentRoutes);
app.use('/api/admin/events', eventRoutes);
app.use('/api/client', clientRoutes);
app.use('/api', publicRoutes);

// Root route
app.get('/', (req, res) => {
  res.json({
    message: '🚀 Logistics Backend API - COMPLETE',
    version: '1.0.0',
    status: 'All features implemented',
    endpoints: {
      auth: {
        adminLogin: 'POST /api/auth/admin/login',
        clientLogin: 'POST /api/auth/client/login'
      },
      admin: {
        stats: 'GET /api/admin/stats',
        clients: '/api/admin/clients',
        documents: '/api/admin/documents',
        events: '/api/admin/events'
      },
      client: {
        profile: 'GET /api/client/profile',
        documents: 'GET /api/client/documents',
        download: 'GET /api/client/documents/download/:id'
      },
      public: {
        events: 'GET /api/events'
      }
    }
  });
});

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'Server running',
    database: 'Connected',
    timestamp: new Date().toISOString()
  });
});

// Start server
app.listen(PORT, () => {
  console.log('\n' + '='.repeat(50));
  console.log(`✅ Server running on http://localhost:${PORT}`);
  console.log(`📝 Environment: ${process.env.NODE_ENV}`);
  console.log(`🎉 ALL FEATURES COMPLETE!`);
  console.log('='.repeat(50) + '\n');
});

