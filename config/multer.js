const multer = require('multer');
const path = require('path');

// Storage configuration
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    // Determine folder based on document type
    let folder = '';
    
    switch (req.body.documentType) {
      case 'Approval Letter':
        folder = 'uploads/documents/approval-letters/';
        break;
      case 'NOC':
        folder = 'uploads/documents/noc/';
        break;
      case 'Invoice':
        folder = 'uploads/documents/invoices/';
        break;
      case 'Security Deposit':
        folder = 'uploads/documents/security-deposits/';
        break;
      default:
        folder = 'uploads/documents/';
    }
    
    cb(null, folder);
  },
  filename: function (req, file, cb) {
    // Generate unique filename
    // Format: timestamp-originalname.pdf
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

// File filter - Only PDFs allowed
const fileFilter = (req, file, cb) => {
  // Check file type
  if (file.mimetype === 'application/pdf') {
    cb(null, true);
  } else {
    cb(new Error('Only PDF files are allowed!'), false);
  }
};

// Multer configuration
const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  }
});

module.exports = upload;