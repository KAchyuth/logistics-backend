// Import mongoose
const mongoose = require('mongoose');

// Create Document Schema
const documentSchema = new mongoose.Schema(
  {
    // Which client does this document belong to?
    clientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Client',
      required: [true, 'Client ID is required']
    },

    // Type of document
    documentType: {
      type: String,
      enum: {
        values: ['Approval Letter', 'NOC', 'Invoice', 'Security Deposit'],
        message: '{VALUE} is not a valid document type'
      },
      required: [true, 'Document type is required']
    },

    // Original file name
    fileName: {
      type: String,
      required: [true, 'File name is required'],
      trim: true
    },

    // Path where file is stored on server
    filePath: {
      type: String,
      required: [true, 'File path is required']
    },

    // File size in bytes
    fileSize: {
      type: Number,
      required: [true, 'File size is required']
    },

    // MIME type (e.g., application/pdf)
    mimeType: {
      type: String,
      required: [true, 'MIME type is required'],
      default: 'application/pdf'
    },

    // Is document available for download?
    isAvailable: {
      type: Boolean,
      default: true
    },

    // Who uploaded this document (admin reference)
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admin',
      required: [true, 'Uploader is required']
    },

    // When was it uploaded?
    uploadedAt: {
      type: Date,
      default: Date.now
    }
  },
  {
    // Automatically add createdAt and updatedAt
    timestamps: true
  }
);

// Compound index - one client can't have duplicate document types
documentSchema.index({ clientId: 1, documentType: 1 }, { unique: true });

// Create and export the model
const Document = mongoose.model('Document', documentSchema);

module.exports = Document;